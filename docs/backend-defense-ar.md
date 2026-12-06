# دليل مناقشة الـ Backend — PortfolioGenie

> هذا الدليل يشرح التنفيذ الموجود في المشروع، ويميّز بوضوح بين المزايا المطبقة والتحسينات المقترحة. الـ API مبني بـ Express وMongoDB/Mongoose.

## 1. ملخص معماري سريع

- الواجهة React/TypeScript، والـ backend Express، والتخزين MongoDB.
- الدخول بالبريد وكلمة المرور أو GitHub OAuth. بعد نجاح الدخول يرجع الـ backend JWT.
- بيانات البورتفوليو تُحفظ كوثيقة مستقلة مرتبطة بالمستخدم.
- قراءة بيانات GitHub تتم من GitHub API، ونتيجة التحليل تُخزّن مؤقتًا في `GithubCache`.
- إنشاء المحتوى يمر من الـ backend إلى Groq عند ضبطه، ثم Gemini، ثم مزود OpenAI-compatible اختياري. المحادثة التفاعلية تستخدم Groq SDK وتُرسل الردود تدريجيًا عبر SSE.

## 2. تصميم قاعدة البيانات

### ERD

```mermaid
erDiagram
    USER o|--|| PORTFOLIO : owns
    USER o|--o{ GITHUB_CACHE : optional_reference

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string avatarUrl
        datetime createdAt
        datetime updatedAt
    }
    PORTFOLIO {
        ObjectId _id PK
        ObjectId userId FK_UK "required"
        Mixed data
        datetime createdAt
        datetime updatedAt
    }
    GITHUB_CACHE {
        ObjectId _id PK
        ObjectId userId FK "optional"
        string username UK
        string name
        string currentBio
        array topLanguages
        array topProjects
        object activitySummary
        datetime createdAt
        datetime updatedAt
    }
```

> `password` في الرسم هو حقل تخزين الـ hash، وليس كلمة المرور الأصلية. و`_id` مفتاح يولّده Mongoose تلقائيًا لكل وثيقة.

### قاموس الحقول (Data Dictionary)

| Entity | Attribute | النوع | PK/FK/UK | مطلوب؟ / ملاحظات |
|---|---|---|---|---|
| `User` | `_id` | ObjectId | PK | يُنشأ تلقائيًا. |
| `User` | `name` | String | — | مطلوب؛ trim؛ حد أقصى 80. التسجيل يفرض 2–80 حرفًا. |
| `User` | `email` | String | UK | مطلوب؛ lowercase وtrim؛ حد أقصى 254؛ يُتحقق من الصيغة عند التسجيل. |
| `User` | `password` | String | — | مطلوب؛ يُخزن bcrypt hash؛ مستبعد من الاستعلامات افتراضيًا. |
| `User` | `avatarUrl` | String | — | اختياري، القيمة الافتراضية نص فارغ. |
| `User` | `createdAt`, `updatedAt` | Date | — | يضيفهما Mongoose عبر `timestamps`. |
| `Portfolio` | `_id` | ObjectId | PK | يُنشأ تلقائيًا. |
| `Portfolio` | `userId` | ObjectId | FK + UK | مطلوب، يشير إلى `User._id`، وفريد لضمان بورتفوليو واحد كحد أقصى لكل مستخدم. |
| `Portfolio` | `data` | Mixed / Object | — | مطلوب؛ يحتوي أقسام المسودة ومصفوفة المشاريع. |
| `Portfolio` | `createdAt`, `updatedAt` | Date | — | يضيفهما Mongoose عبر `timestamps`. |
| `GithubCache` | `_id` | ObjectId | PK | يُنشأ تلقائيًا. |
| `GithubCache` | `userId` | ObjectId | FK اختياري | يشير إلى `User._id` إذا تم ربطه؛ الكود الحالي لا يملؤه عند تحديث الـ cache. |
| `GithubCache` | `username` | String | UK | مطلوب وlowercase؛ فريد لمنع تكرار cache لاسم الحساب. |
| `GithubCache` | `name`, `currentBio` | String | — | اختياريان. |
| `GithubCache` | `topLanguages` | Array of Object | — | كل عنصر: `language: String`, `count: Number`. |
| `GithubCache` | `topProjects` | Array of Object | — | كل عنصر: `name`, `description`, `url`, `stargazerCount: Number`, و`primaryLanguage.name`. |
| `GithubCache` | `activitySummary` | Object | — | `publicRepos`, `followers`, `following`, `totalRepos` من نوع Number. |
| `GithubCache` | `createdAt`, `updatedAt` | Date | — | يضيفهما Mongoose عبر `timestamps`. |

### الموديلات والعلاقات

| Model | البيانات الأساسية | العلاقة والقرار |
|---|---|---|
| `User` | الاسم، البريد، hash كلمة المرور، الصورة | نقطة ملكية بيانات المستخدم. البريد عليه unique index. كلمة المرور غير ظاهرة افتراضيًا في استعلامات Mongoose (`select: false`). |
| `Portfolio` | `userId` و`data` | Referencing مع `User` باستخدام ObjectId، لأن لكل مستخدم وثيقة بورتفوليو واحدة على الأكثر، و`userId` عليه unique index. كل Portfolio يجب أن يرتبط بمستخدم واحد؛ أما المستخدم فيمكن أن لا يملك Portfolio بعد أو يملك واحدًا. أقسام البورتفوليو ومصفوفة المشاريع مضمنة داخل `data` كوثيقة واحدة لأنها تُقرأ وتُحفظ معًا كمسودة واحدة. |
| `GithubCache` | اسم GitHub وتحليل المستودعات واللغات والمشاريع | Cache منفصل لتفادي وضع بيانات مشتقة ومتغيرة داخل وثيقة المستخدم. `username` فريد. حقل `userId` اختياري؛ نظريًا يمكن أن يرتبط المستخدم بصفر أو عدة سجلات cache، لكن المسار الحالي يعمل بالـ username ولا يملأ هذا المرجع عند تحديث الـ cache، لذلك لا توجد علاقة مستخدم فعالة في التدفق الحالي. |

### العلاقات والـ Cardinality

| العلاقة | النوع | اختيارية؟ | التفسير |
|---|---|---|---|
| `User` — `Portfolio` (`owns`) | 1:1، مع صفر أو واحد Portfolio لكل User | من جهة User اختيارية؛ من جهة Portfolio إلزامية | المستخدم الجديد قد لا يكون أنشأ بورتفوليو بعد. كل وثيقة Portfolio تتطلب `userId`، وunique على `userId` يمنع وجود أكثر من Portfolio للمستخدم. |
| `User` — `GithubCache` (`optional_reference`) | User واحد إلى 0..N cache؛ وكل cache إلى 0..1 User | اختيارية من جهة cache بسبب عدم إلزام `userId` | الحقل موجود كمرجع اختياري، لكن endpoint التحليل لا يربطه بالمستخدم في التنفيذ الحالي. الربط الفعلي للـ cache يتم بواسطة `username` الفريد. |
| `Portfolio` — `Project` | لا توجد علاقة كيان مستقلة | — | لا يوجد Model/Collection باسم Project؛ المشاريع Embedded كمصفوفة داخل `Portfolio.data.projects`، لذلك لا نرسمها ككيان مستقل في ERD الحالي. |

**ليه المشاريع Embedded؟** المشروع جزء من البورتفوليو في تجربة التحرير والحفظ، ولا توجد له CRUD endpoints أو صلاحيات مستقلة في التنفيذ الحالي. تضمينها يقلل عدد الاستعلامات ويحفظ المسودة معًا. لو أصبحت المشاريع كبيرة أو احتاجت مشاركة/بحثًا/تحديثًا منفصلًا، وقتها يكون فصل `Project` وربطه بـ `Portfolio` أو `User` أنسب.

> `data` من نوع `Mixed`، لذلك MongoDB لا يفرض schema تفصيليًا على كل قسم. التطبيق يتحقق حاليًا من وجود الأقسام المطلوبة فقط؛ التحقق العميق من خصائص كل مشروع وقسم تحسين موصى به.

### Validations وIndexes

| الحقل/المدخل | التحقق الموجود |
|---|---|
| User name | مطلوب، trim، من 2 إلى 80 حرفًا في التسجيل. |
| User email | مطلوب، lowercase وtrim، أقصى 254، صيغة البريد تُفحص في controller، وفريد بقاعدة البيانات. |
| User password | مطلوب، 8–72 bytes قبل hash بـ bcrypt. الحد الأعلى مرتبط بحد bcrypt. |
| Portfolio data | يجب أن تكون object غير array، وتشمل `personal`, `about`, `skills`, `experiences`, `education`, `socialLinks`. `projects` جزء من نوع الواجهة لكنه ليس ضمن قائمة الأقسام التي يفحصها الـ controller حاليًا. |
| AI request | `task` واحدة من `bio`, `project`, `assistant`، و`content` نص من 1 إلى 5000 حرف. يقبل `history` حتى 20 رسالة من `user` أو `assistant`، وكل رسالة حتى 5000 حرف. JSON body limit هو 1MB. |
| GitHub username | مطلوب في query، من 1 إلى 39 حرفًا، أحرف/أرقام/شرطة. |
| Indexes | Unique على `User.email`، و`Portfolio.userId`، و`GithubCache.username`. الأول يمنع تكرار الحساب، والثاني يفرض بورتفوليو واحدًا لكل مستخدم، والثالث يمنع تكرار cache لنفس اسم GitHub. |

## 3. توثيق الـ API

كل المسارات مسبوقة بـ `/api`. المسارات المحمية تتطلب:

```http
Authorization: Bearer <JWT>
Content-Type: application/json
```

| Method | Endpoint | الوظيفة | محمي؟ |
|---|---|---|---|
| GET | `/api/health` | فحص أن الـ API يعمل | لا |
| POST | `/api/auth/register` | إنشاء حساب وإرجاع token والمستخدم | لا |
| POST | `/api/auth/login` | التحقق من الحساب وإرجاع token والمستخدم | لا |
| POST | `/api/auth/github` | إكمال GitHub OAuth باستخدام authorization code | لا |
| GET | `/api/auth/me` | جلب المستخدم الحالي من JWT | نعم |
| GET | `/api/portfolio` | جلب بورتفوليو المستخدم الحالي | نعم |
| PUT | `/api/portfolio` | إنشاء أو تحديث بورتفوليو المستخدم الحالي | نعم |
| POST | `/api/ai/generate` | توليد أو تحسين محتوى بورتفوليو | نعم |
| POST | `/api/ai/chat/stream` | محادثة Groq ببث SSE وسجل سياق اختياري | نعم |
| GET | `/api/github/repos?username=:username` | جلب مستودعات GitHub العامة | لا |
| GET | `/api/github/analysis?username=:username` | تحليل الحساب وحفظ النتيجة في cache | لا |

`/api/ai/generate` مخصص للتوليد غير المتدفق، و`/api/ai/chat/stream` للمحادثة المتدفقة. كذلك `/api/portfolio` ليس مفتوحًا للزوار.

### أمثلة طلبات أساسية

**تسجيل مستخدم — `POST /api/auth/register`**

```json
{
  "name": "Sara Ahmed",
  "email": "sara@example.com",
  "password": "StrongPass123"
}
```

استجابة النجاح `201` فيها `data.token` و`data.user`. سجّل الـ token واستخدمه كـ Bearer في طلبات البورتفوليو والـ AI.

**تسجيل الدخول — `POST /api/auth/login`**

```json
{
  "email": "sara@example.com",
  "password": "StrongPass123"
}
```

**حفظ البورتفوليو — `PUT /api/portfolio`**

```json
{
  "data": {
    "personal": {},
    "about": {},
    "skills": {},
    "experiences": [],
    "education": [],
    "socialLinks": {},
    "projects": []
  }
}
```

الأقسام أعلاه موضحة مختصرًا؛ في الطلب الفعلي تُرسل خصائص الأقسام حسب أنواع الواجهة في `frontend/src/components/Portfolio/types.ts`.

**توليد محتوى — `POST /api/ai/generate`**

```json
{
  "task": "bio",
  "content": "I am a junior developer interested in React and Node.js."
}
```

الاستجابة الناجحة تكون على شكل `{ "success": true, "data": { "content": "..." } }`.

## 4. الأمان

### المطبق حاليًا

- **كلمات المرور:** لا تُخزن كنص صريح؛ التسجيل يستخدم `bcryptjs` مع cost factor يساوي 12، والدخول يقارن باستخدام `bcrypt.compare`. حقل كلمة المرور مخفي افتراضيًا عن استعلامات Mongoose.
- **JWT:** بعد نجاح الدخول يُوقّع backend token يحتوي `sub` بمعرّف المستخدم، باستخدام `JWT_SECRET`، وصلاحيته الافتراضية 7 أيام (`JWT_EXPIRES_IN` قابل للضبط). Middleware يقرأ `Authorization: Bearer ...` ويتحقق بـ `jwt.verify`، ثم يضع هوية المستخدم في `req.userId`.
- **AI API keys:** مفاتيح Gemini/OpenAI تُقرأ من بيئة الـ backend وتُرسل من الخادم لمزود AI. لا تُعرّف كـ `VITE_*` ولا تُرسل للمتصفح.
- **Environment:** متغيرات الخادم في `backend/.env`، و`.env` مستثنى من Git حسب `backend/.gitignore`. ملف المثال `backend/.env.example` لا يحتوي أسرارًا حقيقية. قيم `VITE_*` للواجهة عامة ولا تصلح لحفظ أسرار.
- **CORS:** `CLIENT_URL` قائمة origins مفصولة بفواصل، والافتراضي `http://localhost:5173`. يُفضّل ضبط origin الإنتاج المحدد فقط.
- **Helmet:** `helmet()` مستخدم لإضافة HTTP security headers.
- **التحقق:** تحقق يدوي من مدخلات التسجيل والدخول، OAuth code، أقسام البورتفوليو، prompt الـ AI، واسم GitHub. الأخطاء لا تكشف تفاصيل الخادم في استجابة 500.

### نقاط يجب قولها بصراحة / تحسينات موصى بها

1. **Rate limiting غير مطبق حاليًا.** أضفه خصوصًا على login/register وAI وGitHub OAuth قبل الإنتاج للحد من التخمين والاستهلاك المكلف.
2. **لا توجد مكتبة express-validator/Joi مستخدمة.** التحقق الحالي يدوي، وتحقق `Portfolio.data` سطحي بسبب `Mixed`. يُنصح بإضافة schema validation تفصيلي ورفض الحقول غير المتوقعة.
3. **التوكن محفوظ في `localStorage` بالواجهة حاليًا.** هذا عملي للتطبيق الحالي لكنه أكثر تعرضًا للسرقة عند وجود XSS؛ للإنتاج يُفضّل تقييم Cookie من نوع `HttpOnly`, `Secure`, `SameSite` مع حماية CSRF، أو تقليل مدة التوكن وتطبيق CSP وتقوية منع XSS.
4. تحقق من وجود `JWT_SECRET` عند بدء الخادم، واستخدم قيمة عشوائية قوية ولا تشاركها. الكود يفشل بوضوح عند محاولة إنشاء token إن لم تكن معرفة.
5. يمكن تحسين JWT بإضافة `issuer`/`audience` عند الحاجة، وإتاحة إبطال الجلسات إذا تطلب المنتج ذلك؛ JWT الحالي stateless وصلاحيته الافتراضية أسبوع.

### متغيرات البيئة ذات الصلة

`MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `GROQ_API_KEY`, `GROQ_MODEL`, `XAI_API_KEY` (legacy alias for Groq), `GEMINI_API_KEY`, `AI_API_KEY`, `AI_API_URL`, `AI_MODEL`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL`.

## 5. الأخطاء وأكواد HTTP

شكل الخطأ القياسي:

```json
{
  "success": false,
  "error": {
    "message": "Email or password is incorrect"
  }
}
```

| Status | أمثلة من التنفيذ |
|---|---|
| 400 Bad Request | بيانات تسجيل غير صالحة، task أو content غير مقبول، أقسام portfolio ناقصة، أو اسم GitHub غير صالح. |
| 401 Unauthorized | لا يوجد Bearer token، token غير صالح/منتهي، أو البريد/كلمة المرور غير صحيحين. |
| 404 Not Found | endpoint غير معروف، أو حساب GitHub غير موجود. |
| 409 Conflict | البريد الإلكتروني مستخدم مسبقًا (Mongo duplicate key). |
| 500 Internal Server Error | خطأ غير متوقع؛ الرسالة عامة وتفاصيل الخطأ تُسجّل على الخادم. |
| 502 / 503 / 504 | فشل/رفض/انتهاء مهلة لدى GitHub أو مزود AI، أو عدم إعداد AI. |

**مثال كلمة مرور خاطئة:** يرجع `401` مع `Email or password is incorrect`؛ لا يكشف إن كان البريد موجودًا أم لا، لتقليل تسريب معلومات الحسابات.

يحوّل `notFoundHandler` المسارات غير الموجودة إلى 404، ثم `errorHandler` يعالج الأخطاء المركزية. بعض التحققات ترجع status ورسالة مباشرة من controller قبل الوصول إلى middleware.

## 6. عرض عملي سريع في Postman

1. شغّل MongoDB، ثم backend من مجلد `backend` بالأمر `npm run dev`.
2. استورد `docs/PortfolioGenie.postman_collection.json` في Postman.
3. ابدأ بـ `Auth / Register` أو `Auth / Login`. عند النجاح تحفظ collection الـ token تلقائيًا في متغير `token`.
4. جرّب `Portfolio / Get portfolio` ثم `Portfolio / Save portfolio`، وبعدها `AI / Generate content`.
5. لتجربة GitHub أدخل اسمًا عامًا في متغير `githubUsername`؛ هذان المساران عامّان ولا يحتاجان JWT.
6. نفّذ `Health` قبل العرض للتأكد من أن الخادم مستجيب.

متغير `baseUrl` الافتراضي هو `http://localhost:5000`. نجاح طلبات AI يتطلب إعداد مفتاح مزود في `backend/.env`.

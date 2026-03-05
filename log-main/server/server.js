
require("dotenv").config();
const express = require("express");
const { createClient } = require("@supabase/supabase-js");
const cors = require("cors");
const multer = require("multer");

const upload = multer(); // للتعامل مع multipart/form-data
const app = express();

// === Body parser JSON ===
app.use(express.json());

// === CORS ===
app.use(
  cors({
    origin: "http://127.0.0.1:5500", // غيّري حسب البورت اللي هتشغلي منه HTML
    methods: ["POST", "GET", "OPTIONS"],
  })
);

// === اتصال بسوبابيز ===
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

//////////////////////////////////////////////////
// ✅ SIGN UP
//////////////////////////////////////////////////
app.post("/auth/signup", upload.single("image"), async (req, res) => {
  try {
    const { email, password, role, name } = req.body;
    const imageFile = req.file; // لو هترسلي صورة

    if (!email || !password || !role || !name) {
      return res.status(400).json({ error: "جميع الحقول مطلوبة" });
    }

    if (!["user", "provider"].includes(role)) {
      return res.status(400).json({ error: "Role غير صالح" });
    }

    // إنشاء الحساب في Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // إدخال الـ role والاسم (ورابط الصورة لو موجودة) في جدول users
    const { error: dbError } = await supabase.from("users").insert([
      {
        id: data.user.id,
        email,
        role,
        name,
        image_url: imageFile ? `uploads/${imageFile.originalname} `: null,
      },
    ]);

    if (dbError) {
      return res.status(400).json({ error: dbError.message });
    }

    res.status(200).json({ message: "تم التسجيل بنجاح" });
  } catch (err) {
    console.error("Signup Error:", err);
    res.status(500).json({ error: "خطأ في السيرفر" });
  }
});

//////////////////////////////////////////////////
// ✅ LOGIN
//////////////////////////////////////////////////
app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "جميع الحقول مطلوبة" });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(400).json({ error: "بيانات الدخول غير صحيحة" });
    }

    // جلب الـ role من جدول users
    const { data: userData, error: roleError } = await supabase
      .from("users")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (roleError) {
      return res.status(400).json({ error: "لم يتم العثور على الدور" });
    }

    res.status(200).json({
      message: "تم الدخول بنجاح",
      role: userData.role,
      session: data.session,
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ error: "خطأ في السيرفر" });
  }
});

//////////////////////////////////////////////////
// ✅ Start server
//////////////////////////////////////////////////
const PORT = 3000;
app.listen(PORT, () =>
  console.log(`✅ السيرفر شغال على: http://localhost:${PORT}`)
);
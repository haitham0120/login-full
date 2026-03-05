
// 1. تعريف عناصر الواجهة
const container = document.querySelector(".container");
const sign_in_btn = document.querySelector("#sign-in-btn");
const sign_up_btn = document.querySelector("#sign-up-btn");
const status_el = document.querySelector("#status");

// 2. دالة تحديث الحالة (عشان تظهر الرسائل بشكل موحد)
function updateStatus(message, type = 'info') {
  if (!status_el) return;
  const icon = type === 'success' ? 'fa-check-circle' : (type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle');
  const color = type === 'success' ? '#2ecc71' : (type === 'error' ? '#e74c3c' : '#38432b');
  
  status_el.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
  status_el.style.color = color;
}

// 3. لوجيك التبديل بين الشاشات (الأنيماشين)
if (sign_up_btn && sign_in_btn) {
  sign_up_btn.addEventListener("click", () => {
    container.classList.add("sign-up-mode");
    updateStatus("جاهز لإنشاء حساب جديد...");
  });

 
}
sign_in_btn.addEventListener("click", () => {
    container.classList.remove("sign-up-mode");
    updateStatus("جاهز لتسجيل الدخول...");
});

// 4. المنطق الرئيسي
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('container');
    const signUpBtn = document.getElementById('sign-up-btn');
    const signInBtn = document.getElementById('sign-in-btn');
    const signupForm = document.getElementById('signup-form');
    const signinForm = document.getElementById('signin-form');

    // أنيميشن التبديل
    signUpBtn?.addEventListener('click', () => {
        container.classList.add("sign-up-mode");
        updateStatus("جاهز لإنشاء الحساب...", 'info');
    });

    signInBtn?.addEventListener('click', () => {
        container.classList.remove("sign-up-mode");
        updateStatus("جاهز لتسجيل الدخول...", 'info');
    });

    // --- إنشاء حساب باستخدام API ---
    signupForm?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value.trim();
        const selectedRole = document.querySelector('input[name="user-role"]:checked')?.value || 'user';

        updateStatus("جاري إرسال البيانات...", 'info');

        try {
            const res = await fetch("http://localhost:3000/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, role: selectedRole }),
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error || "حدث خطأ أثناء التسجيل");

            updateStatus("تم إنشاء الحساب بنجاح! يرجى تسجيل الدخول.", 'success');
            signupForm.reset();
            setTimeout(() => container.classList.remove("sign-up-mode"), 2000);

        } catch (err) {
            console.error(err);
            updateStatus("حصل خطأ: " + err.message, 'error');
        }
    });

    // --- تسجيل الدخول باستخدام API ---
    signinForm?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('signin-email').value.trim();
        const password = document.getElementById('signin-password').value.trim();

        updateStatus("جاري التحقق من بيانات الدخول...", 'info');

        try {
            const res = await fetch("http://localhost:3000/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error || "حدث خطأ أثناء تسجيل الدخول");

            updateStatus("تم الدخول بنجاح!", 'success');
            localStorage.setItem('userData', JSON.stringify({ email, role: data.role }));

            setTimeout(() => {
                window.location.href = '/index.html';
            }, 1500);

        } catch (err) {
            console.error(err);
            updateStatus("حصل خطأ: " + err.message, 'error');
        }
    });
});
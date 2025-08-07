// ✅ Initialize Supabase clientf
const supabase = window.supabase.createClient(
  'https://ehywbgdipgtgbfcnqlyx.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoeXdiZ2RpcGd0Z2JmY25xbHl4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ1MDc0NzYsImV4cCI6MjA3MDA4MzQ3Nn0.Ge71-7jxXkakqyDK1xjDegctfVFgpyCxZjqZW2vbePI'
);

console.log("✅ Supabase client initialized");

// ✅ SIGNUP
const signupForm = document.getElementById("signup-form");
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      console.error("❌ Signup failed:", error.message);
      alert("Signup failed: " + error.message);
      return;
    }

    // Check if user role already exists
    const { data: existingRole, error: fetchError } = await supabase
      .from("user_roles")
      .select("*")
      .eq("email", email)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error("❌ Role fetch error:", fetchError.message);
      alert("Could not check existing role: " + fetchError.message);
      return;
    }

    // Only insert if role not found
    if (!existingRole) {
      const { error: insertError } = await supabase
        .from("user_roles")
        .insert([{ email, role: "logistic" }]); 

      if (insertError) {
        console.error("⚠️ Role insert failed:", insertError.message);
        alert("Role insert failed: " + insertError.message);
        return;
      }

      console.log("✅ Role inserted for", email);
    } else {
      console.log("ℹ️ Role already exists for", email);
    }

    alert("✅ Signup successful!");
    window.location.href = "login.html";
  });
}

// ✅ LOGIN
const loginForm = document.getElementById("login-form");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });


    // 🔎 Fetch role from user_roles table
    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("email", email)
      .single();

    if (roleError) {
      console.error("⚠️ Could not fetch role:", roleError.message);
      alert("Role check failed: " + roleError.message);
      return;
    }

    if (roleData?.role === "logistics") {
      alert("✅ Login successful! Redirecting to dashboard...");
      window.location.href = "dashboard.html";
    } else {
      alert("❌ Access denied. Not a logistics user.");
    }
  });
}

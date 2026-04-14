export const registerUser = async (name, email, password) => {
  const res = await fetch("http://localhost:8000/api/users/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });

  if (!res.ok) {
    throw new Error("Register failed");
  }

  return res.json();
};

export const loginUser = async (email, password) => {
  const res = await fetch("http://localhost:8000/api/users/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ 
      email: email.toLowerCase().trim(), 
      password 
    }),
  });

  if (!res.ok) {
    throw new Error("Login failed");
  }

  return res.json();
};
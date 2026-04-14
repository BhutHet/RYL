export async function placeOrder(order) {
  const res = await fetch(
    "http://localhost:8000/api/orders/place",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(order)
    }
  );

  return res.json();
}


export async function getUserOrders(userId) {
  const res = await fetch(
    `http://localhost:8000/api/orders/user/${userId}`
  );

  return res.json();
}
export const createUserToken = async (id, token) => {
  const response = await fetch(
    "https://api.authub.tech/account/createtoken",
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
         Authorization: token,
      },
      body: JSON.stringify({
        id: Number(id),
      }),
    },
  );

  if (response.ok) {
    const data = await response.json();
    return data.token;
  } else {
    const errorText = await response.text(); // hata mesajını loglamak için
    console.error("Server error:", errorText);
    throw new Error("Token Is Not Created");
  }
};

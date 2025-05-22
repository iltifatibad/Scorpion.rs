export const createUserToken = async (token) => {
  const response = fetch("http://127.0.0.1:8000/api/account/createtoken/", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },

    //make sure to serialize your JSON body
    body: JSON.stringify({
      token: token,
    }),
  })
   if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      throw new Error('Token oluşturulamadı');
    }
}

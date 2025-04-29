use serde::{Deserialize, Serialize};

#[derive(Clone)]
pub struct KeysPaths {
    pub priv_key: String,
    pub public_key: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct SigninUser {
    pub name: String,
    pub surname: String,
    pub email: String,
    pub password: String,
    pub company: String,
}

#[derive(Debug, Deserialize)]
pub struct LoginUser {
    pub email: String,
    pub password: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Returntoken {
    pub token: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Userdata {
    pub id: i64,
    pub name: String,
    pub surname: String,
    pub email: String,
    pub company: String,
    pub plan: String,
}

use serde::{Deserialize, Serialize};
use sha1::digest::typenum::Integer;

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

#[derive(Debug, Deserialize, Serialize, Clone)]
pub struct Returntoken {
    pub id: i32,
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
    pub tfa: String,
    pub tokenusage: i64,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct CreateToken {
    pub id: i64,
}

#[derive(Serialize, Deserialize)]
pub struct TokenResponse {
    pub token: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PersonalTokenSchema {
    pub id: i64,
    pub username: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct OTP {
    pub otp: i64,
    pub id: i64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct TokenResult {
    pub result: String,
    pub data: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct AuthToken {
    pub id: i64,
    pub token: String,
}

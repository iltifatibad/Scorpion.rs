use crate::schema;
use crate::smtp::*;
use crate::{token::*, KeysPaths};
use actix_multipart::Multipart;
use actix_web::dev::HttpServiceFactory;
use actix_web::{body::to_bytes, http, HttpMessage, HttpRequest};
use actix_web::{web, Error, HttpResponse};
use chrono::Utc;
use futures_util::{AsyncBufReadExt, StreamExt, TryFutureExt};
use libsql::ffi::libsql_api_routines;
use libsql::ffi::SQLITE_OK_LOAD_PERMANENTLY;
use libsql::Row;
use rand::{self, Rng};
use schema::*;
use serde::{Deserialize, Serialize};
use std::any::Any;
use std::fs::File;
use std::io::Write;

pub async fn create_user(
    user: web::Json<SigninUser>,
    db: web::Data<libsql::Database>,
    keys: web::Data<KeysPaths>,
) -> Result<HttpResponse, Error> {
    let mut ranid: i32 = rand::thread_rng().gen();
    let conn = db.connect().expect("Hello");

    // Check if user with generated ID already exists
    let query_result = conn
        .query("SELECT * FROM users WHERE id = ?", libsql::params![ranid])
        .await;

    if let Ok(mut rows) = query_result {
        if let Ok(Some(_row)) = rows.next().await {
            ranid = rand::thread_rng().gen();
        }
    }

    let email_query_result = conn
        .query(
            "SELECT * FROM users WHERE email = ?",
            libsql::params![user.email.clone()],
        )
        .await;
    println!("Checkig gmail {}", user.email.clone());

    if let Ok(mut rows) = email_query_result {
        if let Ok(Some(_row)) = rows.next().await {
            return Ok(HttpResponse::BadRequest().json("Email already registered"));
        }
    }

    let tokenschema = TokenSchema {
        user_id: ranid,
        user_role: "user".to_string(),
        // priv_key_path: keys.priv_key.clone(),
        // pub_key_path: keys.public_key.clone(),
    };

    let token = tokenschema.tokencreate().await;
    let token_value = match token.clone() {
        Ok(token) => token.token, // Returntoken içindeki String alan (örneğin token)
        Err(e) => {
            // Hata durumunda istemciye hata mesajı döndür
            return Ok(
                HttpResponse::InternalServerError().json(format!("Token oluşturma hatası: {}", e))
            );
        }
    };
    print!("SCHEMAAAAA {:?}", token_value);

    let registertime = Utc::now().to_string();

    let result = conn.execute(
        "INSERT INTO users (id, name, surname, email, company, duty, password, token, registertime, plan, tokenratelimit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        libsql::params![
            ranid,
            user.name.clone(),
            user.surname.clone(),
            user.email.clone(),
            user.company.clone(),
            "user",
            user.password.clone(),
            token_value.clone(),
            registertime,
            "free",
            100
        ],
    ).await;

    let tfa = EmailRequest {
        email: user.email.clone(),
    };

    let tfa_send = tfa.send_verification(db.clone()).await;

    match tfa_send {
        Ok(response) => {
            // HTTP yanıtının gövdesini String olarak almaya çalış
            let body = to_bytes(response.into_body()).await;
            let body_str = match body {
                Ok(bytes) => String::from_utf8(bytes.to_vec())
                    .unwrap_or_else(|_| "Yanıt okunamadı".to_string()),
                Err(_) => "Gövde alınamadı".to_string(),
            };
            println!("E-posta gönderim yanıtı: {}", body_str);
            // İlerideki kodlara devam et
        }
        Err(e) => {
            println!("E-posta gönderim hatası: {}", e);
            // İlerideki kodlara devam et
        }
    }

    match result {
        Ok(_) => {
            let _create_limit = conn.execute("INSERT INTO limits (id, token_usage, login_usage, signup_usage) VALUES (?, ?, ?, ?)",
                libsql::params![ranid, 0, 0, 0]).await;
            Ok(HttpResponse::Ok().json(token.clone()))
        }
        Err(e) => {
            eprintln!("Error occurred while inserting user: {:?}", e);
            Ok(HttpResponse::InternalServerError().json(format!("Error: {}", e)))
        }
    }
}

pub async fn login_user(
    user: web::Json<LoginUser>,
    db: web::Data<libsql::Database>,
    req: HttpRequest,
) -> Result<HttpResponse, Error> {
    let conn = db.connect().expect("A");

    // Query the database for the user
    let query_result = conn.query(
        "SELECT id, name, surname, email, password, token, tfa FROM users WHERE email = ? AND password = ?",
        libsql::params![user.email.clone(), user.password.clone()]
    ).await;

    match query_result {
        Ok(mut rows) => {
            if let Some(return_token) = rows.next().await.expect("B") {
                let check_token = TokenDecrypteSchema {
                    token: return_token.get(5).unwrap(),
                    database: db.clone(),
                };

                check_token.decrypte().await;

                let ret_token = Returntoken {
                    id: return_token.get(0).unwrap(),
                    token: return_token.get(5).unwrap(),
                };
                println!("{:?}", ret_token.token);
                Ok(HttpResponse::Ok().json(ret_token))
            } else {
                Ok(HttpResponse::BadRequest().json("Not Ok"))
            }
        }
        Err(_) => Ok(HttpResponse::BadRequest().json("Not Ok")),
    }
}

pub async fn get_data(
    db: web::Data<libsql::Database>,
    req: HttpRequest,
) -> Result<HttpResponse, Error> {
    let mut token_status: bool = false;
    let token = req
        .headers()
        .get("authorization")
        .unwrap()
        .to_str()
        .unwrap();

    let check_token = TokenDecrypteSchema {
        token: token.to_string(),
        database: db.clone(),
    };

    println!("TOKEN DECRIPTING .....");
    let result = check_token.decrypte().await;
    println!("TOKEN DECRYPTED .....");
    if result.contains(" Token Updated : ") {
        println!(" TOKEN UPDATED GRINDER ");
        let new_token = result.split_once("Token Updated : ").unwrap().1.trim();
        let response = TokenResponse {
            token: new_token.to_string(),
        };
        return Ok(HttpResponse::Unauthorized().json(response));
    } else if result.contains(" Token Verified ") {
        println!(" Token Verified ");
    } else if result.contains(" Failed To Decrypte Token ") {
        return Ok(HttpResponse::BadRequest().json(" FAILED TO DECRYPTE TOKEN GRINDERRRRR "));
    }

    let conn = db.connect().expect("Failed To Connect DataBase");
    let query = conn
        .query(
            "SELECT id, name, surname, email, company, plan, tfa  FROM users WHERE token = ? ",
            libsql::params![token],
        )
        .await;
    println!("{}", token);
    match query {
        Ok(mut rows) => {
            if let Some(datas) = rows.next().await.expect("Failed Read Datas") {
                let query_limit = conn
                    .query(
                        "SELECT token_usage from limits WHERE id = ? ",
                        libsql::params![datas.get(0)],
                    )
                    .await;
                match query_limit {
                    Ok(mut limit_row) => {
                        if let Some(limit_data) = limit_row
                            .next()
                            .await
                            .expect("Failed To Get Data From Database")
                        {
                            let data = Userdata {
                                id: datas.get(0).unwrap(),
                                name: datas.get(1).unwrap(),
                                surname: datas.get(2).unwrap(),
                                email: datas.get(3).unwrap(),
                                company: datas.get(4).unwrap(),
                                plan: datas.get(5).unwrap(),
                                tfa: datas.get(6).unwrap(),
                                tokenusage: limit_data.get(0).unwrap(),
                            };
                            Ok(HttpResponse::Ok().json(data))
                        } else {
                            Ok(HttpResponse::BadRequest()
                                .json(" Failed To Get Token Limit From DataBase "))
                        }
                    }
                    Err(_) => Ok(HttpResponse::BadRequest().json(" Row Isn't Returned ")),
                }
            } else {
                Ok(HttpResponse::BadRequest().json("Token Isn't Find"))
            }
        }
        Err(_) => Ok(HttpResponse::BadRequest().json("Row Isn't Returned")),
    }
}

pub async fn tokenuser(
    data: web::Json<TokenUser>,
    db: web::Data<libsql::Database>,
    req: HttpRequest,
) -> Result<HttpResponse, Error> {
    let conn = db
        .connect()
        .expect(" Failed To Connect DataBase While Get Token For Check ");

    let check_token = req
        .headers()
        .get("authorization")
        .unwrap()
        .to_str()
        .unwrap();

    let check = conn
        .query(
            "SELECT token,tfa FROM users WHERE id = ?",
            libsql::params![data.id.clone()],
        )
        .await;
    if let Some(row) = check.unwrap().next().await.unwrap() {
        let token: String = row.get(0).unwrap();
        let tfa: String = row.get(1).unwrap();
        if token == check_token {
            if tfa == "Active".to_string() {
                let token = TokenUser {
                    id: data.id.clone(),
                };

                let create_token = token.tokenusercreate(db.clone()).await;
                println!("{}", create_token);
                let response = TokenResponse {
                    token: create_token,
                };
                return Ok(HttpResponse::Ok().json(response));
            } else {
                Ok(HttpResponse::BadRequest().json(" Please Activate Account For Create Token "))
            }
        } else {
            Ok(HttpResponse::BadRequest().json(" InCorrect ID "))
        }
    } else {
        Ok(HttpResponse::BadRequest().json(" Failed To Find Token "))
    }
}

pub async fn tokenuserstatistics(
    db: web::Data<libsql::Database>,
    req: HttpRequest,
) -> Result<HttpResponse, Error> {
    let id = req
        .headers()
        .get("authorization")
        .unwrap()
        .to_str()
        .unwrap()
        .parse::<i32>()
        .unwrap();

    let statistics = TokenUser { id: id.clone() };

    let value = statistics.tokengetstatistics(db).await?;

    Ok(HttpResponse::Ok().json(value))
}

pub async fn personaltokens(
    db: web::Data<libsql::Database>,
    req: HttpRequest,
    payload: web::Json<PersonalTokenSchema>,
) -> Result<HttpResponse, Error> {
    let conn = db.connect().expect(" Failed To Connect DataBase ");
    let check_token = req
        .headers()
        .get("authorization")
        .unwrap()
        .to_str()
        .unwrap();
    let auth_id = payload.id;
    let mut id = String::new();

    let check = conn
        .query(
            "SELECT token FROM usertoken WHERE id = ?",
            libsql::params![auth_id.clone()],
        )
        .await;

    if let Some(row) = check.unwrap().next().await.unwrap() {
        let token: String = row.get(0).unwrap();

        if token == check_token {
            if payload.username != None {
                id = auth_id.to_string() + id.as_str();
            } else {
                id = auth_id.to_string();
            }
            let token = TokenUser {
                id: id.parse::<i32>().unwrap(),
            };

            let create_token = token.tokenpersonal(db.clone()).await;
            let token_result = TokenResult {
                result: "Success".to_string(),
                data: create_token,
            };

            Ok(HttpResponse::Ok().json(token_result))
        } else {
            Ok(HttpResponse::InternalServerError().json(" UnAuthorizated User"))
        }
    } else {
        Ok(HttpResponse::BadRequest().json(" Token Not Found "))
    }
}

pub async fn auth(
    otp: web::Json<OTP>,
    db: web::Data<libsql::Database>,
) -> Result<HttpResponse, Error> {
    let conn = db
        .connect()
        .expect(" Failed To Connect To Db While Checking OTP ");
    let check = conn
        .query(
            "SELECT OTP FROM users WHERE id = ? ",
            libsql::params![otp.id],
        )
        .await;
    match check {
        Ok(mut rows) => {
            if let Some(return_otp) = rows.next().await.expect("A") {
                let c_otp: i64 = return_otp.get(0).unwrap();
                if c_otp == otp.otp {
                    let query = conn
                        .execute(
                            "UPDATE users SET tfa = ? WHERE id = ?",
                            libsql::params!["Active", otp.id],
                        )
                        .await;
                    match query {
                        Ok(_) => Ok(HttpResponse::Ok().finish()),
                        Err(_) => {
                            Ok(HttpResponse::BadRequest().json(" Failed To UpDate OTP Status "))
                        }
                    }
                } else {
                    Ok(HttpResponse::BadRequest().json(" OTP Code Isn't True "))
                }
            } else {
                println!(" Failed To Find OTP ");
                Ok(HttpResponse::BadRequest().finish())
            }
        }
        Err(e) => {
            println!(" Error While Checking OTP {}", e);
            Ok(HttpResponse::BadRequest().finish())
        }
    }
}

pub async fn sendotp(payload: web::Json<EmailRequest>, db: web::Data<libsql::Database>) -> String {
    let tfa = EmailRequest {
        email: payload.email.clone(),
    };

    let tfa_send = tfa.send_verification(db).await;

    match tfa_send {
        Ok(response) => {
            let body = to_bytes(response.into_body()).await;
            let body_str = match body {
                Ok(bytes) => String::from_utf8(bytes.to_vec())
                    .unwrap_or_else(|_| "Yanıt okunamadı".to_string()),
                Err(_) => "Gövde alınamadı".to_string(),
            };
            println!("E-posta gönderim yanıtı: {}", body_str);
            "Ok".to_string()
        }
        Err(e) => {
            println!("E-posta gönderim hatası: {}", e);
            "Ok".to_string()
        }
    }
}

pub async fn auth_token(
    payload: web::Json<AuthToken>,
    req: HttpRequest,
    db: web::Data<libsql::Database>,
) -> Result<HttpResponse, Error> {
    let conn = db
        .connect()
        .expect(" Failed To Connect Database While Decrypting Token .");
    let get_auth = req
        .headers()
        .get("authorization")
        .unwrap()
        .to_str()
        .unwrap();

    let query = conn
        .query(
            "SELECT id FROM usertoken WHERE token = ?",
            libsql::params![get_auth],
        )
        .await;

    match query {
        Ok(mut row) => {
            if let Some(data) = row.next().await.expect(" Failed To Read Data ") {
                let id: i64 = data.get(0).unwrap();
                if id == payload.id {
                    println!("Okay")
                } else {
                    return Ok(HttpResponse::BadRequest().json(" UnAuthorizated Data "));
                }
            } else {
                return Ok(HttpResponse::BadRequest().json(" False ID Or Token "));
            }
        }
        Err(_) => return Ok(HttpResponse::BadRequest().json(" Can't Found Row ")),
    }

    let query = conn
        .query(
            "SELECT 1 FROM createdtokens WHERE token = ? AND id = ? LIMIT 1",
            libsql::params![payload.token.clone(), payload.id],
        )
        .await;

    match query {
        Ok(mut rows) => {
            if let Some(_) = rows.next().await.expect(" Fail ") {
                let check_token = TokenDecrypteSchema {
                    token: payload.token.clone(),
                    database: db,
                };

                let result = check_token.decrypte_for_user().await;
                if result == " Failed To Decrypte Token ".to_string() {
                    let response = TokenResult {
                        result: "Fail".to_string(),
                        data: " Failed To Decrypte Token".to_string(),
                    };

                    return Ok(HttpResponse::BadRequest().json(response));
                } else if result == "False Token Type".to_string() {
                    let response = TokenResult {
                        result: "Fail".to_string(),
                        data: " False Token ".to_string(),
                    };
                    return Ok(HttpResponse::BadRequest().json(response));
                } else if result.contains(" Token Updated : ") {
                    let splitter = " Token Updated : ";
                    let new_result = result
                        .split_once(splitter)
                        .map(|(_, after)| after.to_string())
                        .unwrap_or_default();
                    let response = TokenResult {
                        result: "Succes. Token Experied And Updated".to_string(),
                        data: new_result,
                    };
                    return Ok(HttpResponse::Ok().json(response));
                } else {
                    let response = TokenResult {
                        result: "Succes. Token Verified".to_string(),
                        data: "".to_string(),
                    };
                    return Ok(HttpResponse::Ok().json(response));
                }
            } else {
                Ok(HttpResponse::BadRequest().json(" Invalid Tokenn "))
            }
        }
        Err(_) => Ok(HttpResponse::BadRequest().json(" Failed To Find Token ")),
    }
}

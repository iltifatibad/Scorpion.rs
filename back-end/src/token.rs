use crate::schema::{Returntoken, TokenResponse};
use actix_multipart::form::json;
use actix_web::web::Form;
use actix_web::{web, HttpResponseBuilder};
use actix_web::{Error, HttpResponse, HttpServer};
use base64::{decode, encode};
use chrono::Utc;
use chrono::{format, DateTime};
use futures_util::{FutureExt, TryFutureExt};
use pem::parse;
use pem::Pem;
use random_string::generate;
use rsa::pkcs1::pem::encoded_len;
use rsa::pkcs1::DecodeRsaPrivateKey;
use rsa::pkcs1::DecodeRsaPublicKey;
use rsa::pkcs1::EncodeRsaPrivateKey;
use rsa::pkcs1::EncodeRsaPublicKey;
use rsa::pkcs8::DecodePublicKey;
use rsa::Pkcs1v15Encrypt;
use rsa::{RsaPrivateKey, RsaPublicKey};
use sha1::{Digest, Sha1};
use shuttle_actix_web::ShuttleActixWeb;
use shuttle_runtime::DbInput;
use shuttle_runtime::SecretStore;
use std::borrow::Borrow;
use std::collections::HashMap;
use std::fs;
use std::fs::File;
use std::io::{Read, Write};
use std::string::ParseError;
use std::time::SystemTime;
#[derive(serde::Serialize, Clone)]
pub struct TokenSchema {
    pub user_id: i32,
    pub user_role: String,
    // pub priv_key_path: String,
    // pub pub_key_path: String,
}

#[derive(serde::Serialize, serde::Deserialize)]
pub struct TokenUser {
    pub id: i32,
}

#[derive(Debug)]
pub struct TokenDecrypteSchema {
    pub token: String,
    pub database: web::Data<libsql::Database>,
    // pub priv_key_path: String,
    //  pub pub_key_path: String,
}

pub struct KeysCreator;

pub trait KeysCreatorTrait {
    async fn keyscreator(&self);
}

pub trait TokenCreate {
    async fn tokencreate(&self) -> Result<Returntoken, String>;
}

pub trait TokenDecrypte {
    async fn decrypte(&self) -> String;
    async fn decrypte_for_user(&self) -> String;
    async fn is_admin(&self) -> Result<HttpResponse, Error>;
}

pub trait TokenUserTrait {
    async fn tokenusercreate(&self, db: web::Data<libsql::Database>) -> String;
    async fn tokengetstatistics(
        &self,
        db: web::Data<libsql::Database>,
    ) -> Result<TokenResponse, Error>;
    async fn tokenpersonal(&self, db: web::Data<libsql::Database>) -> String;
}

impl KeysCreatorTrait for KeysCreator {
    async fn keyscreator(&self) {
        let home_dir = std::env::current_dir().expect("Failed to get home directory");
        let private_key_path = home_dir.join("private_key.pem");
        let public_key_path = home_dir.join("public_key.pem");

        let mut rng = rand::thread_rng();
        let private_key = RsaPrivateKey::new(&mut rng, 2048).expect(" Failed To Generate Priv Key");
        let public_key = RsaPublicKey::from(&private_key);
        let mut privfile =
            File::create(private_key_path.clone()).expect("Unable To Open Private File For Saving");
        let mut pubfile =
            File::create(public_key_path.clone()).expect("Unable To Open Public File For Saving");
        privfile
            .write_all(
                private_key
                    .to_pkcs1_pem(rsa::pkcs8::LineEnding::LF)
                    .unwrap()
                    .to_string()
                    .as_bytes(),
            )
            .expect("Failed To Write Data !");
        pubfile
            .write_all(
                public_key
                    .to_pkcs1_pem(rsa::pkcs8::LineEnding::LF)
                    .unwrap()
                    .to_string()
                    .as_bytes(),
            )
            .expect("Failed To Write Data !");
    }
}

impl TokenCreate for TokenSchema {
    async fn tokencreate(&self) -> Result<Returntoken, String> {
        let time = chrono::Utc::now();
        let data_for_token = format!("{}.{}.{:?}", self.user_id, self.user_role, time);

        // let pem_path = self.priv_key_path.clone();
        // let pem_path_public = self.pub_key_path.clone();

        let home_dir = std::env::current_dir().expect("Failed to get home directory");
        let private_key_path = home_dir.join("private_key.pem");
        let public_key_path = home_dir.join("public_key.pem");

        if fs::exists(&private_key_path).unwrap() {
            println!("File Exists");
        } else {
            println!("Creating Keys");
            match File::create(private_key_path.clone()) {
                Ok(_) => {}
                Err(e) => {
                    eprintln!("Failed to create private key file: {}", e);
                    return Err(e.to_string());
                }
            };

            match File::create(public_key_path.clone()) {
                Ok(_) => {}
                Err(e) => {
                    eprintln!("Failed to create public key file: {}", e);
                    return Err(e.to_string());
                }
            };

            KeysCreator.keyscreator().await;
        }

        let range = &mut rand::thread_rng();

        let public_key_pem = fs::read_to_string(public_key_path.clone()).expect("AAAAA");
        let public_key = RsaPublicKey::from_pkcs1_pem(&public_key_pem).unwrap();

        let encrypted_token = public_key.encrypt(range, Pkcs1v15Encrypt, data_for_token.as_bytes());
        let base64_encoded = match encrypted_token {
            Ok(token) => encode(&token),
            Err(e) => {
                eprintln!("RSA encryption error: {}", e);
                return Err("Hata".to_string());
            }
        };
        let tokid = Returntoken {
            id: self.user_id,
            token: base64_encoded,
        };
        Ok(tokid)
        // base64_encoded
    }
}

impl TokenDecrypte for TokenDecrypteSchema {
    async fn decrypte(&self) -> String {
        let token = self.token.clone();
        let decoded_token = decode(token);
        println!("Decoded Token {:?}", decoded_token.clone());
        let home_dir = std::env::current_dir().expect("Failed to get home directory");
        let private_key_path = home_dir.join("private_key.pem");
        let public_key_path = home_dir.join("public_key.pem");

        let private_key_pem =
            fs::read_to_string(private_key_path.clone()).expect("Failed to read private key");
        let private_key = RsaPrivateKey::from_pkcs1_pem(&private_key_pem).unwrap();

        let decrypted_data = private_key.decrypt(Pkcs1v15Encrypt, &decoded_token.unwrap());
        match &decrypted_data {
            Ok(data) => {
                println!("Decrypted TOKENNNNN {:?}", decrypted_data)
            }
            Err(_) => return " Failed To Decrypte Token ".to_string(),
        }
        let data_for_check = match String::from_utf8(decrypted_data.unwrap()) {
            Ok(data) => data,
            Err(e) => e.to_string(),
        };
        let parts_of_token: Vec<&str> = data_for_check.split(".").collect();
        if parts_of_token.len() < 2 {
            return "False Token Type".to_string();
        }
        let (random_id, role, create_time) =
            (parts_of_token[0], parts_of_token[1], parts_of_token[2]);
        let now = chrono::Utc::now();
        let format_now = format!("{}Z", create_time);
        println!(" CREATE TIME : {}", create_time);
        let fixed_offset_datetime: DateTime<_> =
            DateTime::parse_from_str(&format_now, "%+").unwrap();

        let str_to_datetime: DateTime<Utc> = fixed_offset_datetime.with_timezone(&Utc);
        let duration = now - str_to_datetime;
        if duration.num_minutes() > 1 {
            let tokenschema = TokenSchema {
                user_id: random_id.parse().unwrap(),
                user_role: "user".to_string(),
                // priv_key_path: self.priv_key_path.clone(),
                // pub_key_path: self.pub_key_path.clone(),
            };
            let new_token = tokenschema.tokencreate().await;
            let token_value = match new_token {
                Ok(token) => token.token, // Returntoken içindeki String alan
                Err(e) => {
                    // Hata durumunda istemciye hata mesajı döndür
                    return " Failed To Create New Token For UpDate Old Token ".to_string();
                }
            };
            println!("NEW TOKEN {}", token_value);
            let database_path = self.database.clone();
            let connect_database = database_path
                .connect()
                .expect("Failed To Connect DataBase )");

            let update_token = connect_database
                .execute(
                    "UPDATE users set token = ? where id = ?",
                    libsql::params![token_value.clone(), random_id.clone()],
                )
                .await;

            match update_token {
                Ok(rows_affected) => {
                    let formatted_data = format!(" Token Updated : {}", token_value);
                    // If the query was successful, you can use rows_affected to check how many rows were modified
                    return formatted_data;
                }
                Err(e) => {
                    // If an error occurred, handle the error here
                    return " Failed When UpDating Token".to_string();
                }
            }
        } else {
            return " Token Verified ".to_string();
        }
        // Ok(HttpResponse::Ok().json("Token Decrypted AAAAA"))
    }

    async fn decrypte_for_user(&self) -> String {
        let token = self.token.clone();
        let decoded_token = decode(token.clone());
        println!("Decoded Token {:?}", decoded_token.clone());
        let home_dir = std::env::current_dir().expect("Failed to get home directory");
        let private_key_path = home_dir.join("private_key.pem");
        let public_key_path = home_dir.join("public_key.pem");

        let private_key_pem =
            fs::read_to_string(private_key_path.clone()).expect("Failed to read private key");
        let private_key = RsaPrivateKey::from_pkcs1_pem(&private_key_pem).unwrap();

        let decrypted_data = private_key.decrypt(Pkcs1v15Encrypt, &decoded_token.clone().unwrap());
        match &decrypted_data {
            Ok(data) => {}
            Err(_) => return " Failed To Decrypte Token ".to_string(),
        }
        let data_for_check = match String::from_utf8(decrypted_data.unwrap()) {
            Ok(data) => data,
            Err(e) => e.to_string(),
        };
        let parts_of_token: Vec<&str> = data_for_check.split(".").collect();
        if parts_of_token.len() < 2 {
            return "False Token Type".to_string();
        }
        let (random_id, role, create_time) =
            (parts_of_token[0], parts_of_token[1], parts_of_token[2]);
        let now = chrono::Utc::now();
        let format_now = format!("{}Z", create_time);
        println!(" CREATE TIME : {}", create_time);
        let fixed_offset_datetime: DateTime<_> =
            DateTime::parse_from_str(&format_now, "%+").unwrap();

        let str_to_datetime: DateTime<Utc> = fixed_offset_datetime.with_timezone(&Utc);
        let duration = now - str_to_datetime;
        if duration.num_hours() > 1 {
            let tokenschema = TokenSchema {
                user_id: random_id.parse().unwrap(),
                user_role: "user".to_string(),
                // priv_key_path: self.priv_key_path.clone(),
                // pub_key_path: self.pub_key_path.clone(),
            };
            let new_token = tokenschema.tokencreate().await;
            let token_value = match new_token {
                Ok(token) => token.token, // Returntoken içindeki String alan
                Err(e) => {
                    // Hata durumunda istemciye hata mesajı döndür
                    return " Failed To Create New Token For UpDate Old Token ".to_string();
                }
            };
            println!("NEW TOKEN {}", token_value);
            let database_path = self.database.clone();
            let connect_database = database_path
                .connect()
                .expect("Failed To Connect DataBase )");

            let update_token = connect_database
                .execute(
                    "UPDATE createdtokens set token = ? where id = ? and token = ?",
                    libsql::params![token_value.clone(), random_id.clone(), token.clone()],
                )
                .await;

            match update_token {
                Ok(rows_affected) => {
                    let formatted_data = format!(" Token Updated : {}", token_value);
                    // If the query was successful, you can use rows_affected to check how many rows were modified
                    return formatted_data;
                }
                Err(e) => {
                    // If an error occurred, handle the error here
                    return " Failed When UpDating Token".to_string();
                }
            }
        } else {
            return " Token Verified ".to_string();
        }
        // Ok(HttpResponse::Ok().json("Token Decrypted AAAAA"))
    }

    async fn is_admin(&self) -> Result<HttpResponse, Error> {
        let token = self.token.clone();
        let decoded_token = decode(token);
        // let private_key_path = self.priv_key_path.clone();
        let home_dir = std::env::current_dir().expect("Failed to get home directory");
        let private_key_path = home_dir.join("private_key.pem");
        let public_key_path = home_dir.join("public_key.pem");

        let private_key_pem =
            fs::read_to_string(private_key_path).expect("Failed to read private key");
        let private_key = RsaPrivateKey::from_pkcs1_pem(&private_key_pem).unwrap();

        let decrypted_data = private_key.decrypt(Pkcs1v15Encrypt, &decoded_token.unwrap());
        match &decrypted_data {
            Ok(data) => {}
            Err(_) => return Ok(HttpResponse::BadRequest().json("Token decryption failed")),
        }
        let data_for_check = match String::from_utf8(decrypted_data.unwrap()) {
            Ok(data) => data,
            Err(e) => e.to_string(),
        };
        let parts_of_token: Vec<&str> = data_for_check.split(".").collect();
        if parts_of_token.len() < 2 {
            return Ok(HttpResponse::Forbidden().json("False Token Type"));
        }
        let (random_id, role, create_time) =
            (parts_of_token[0], parts_of_token[1], parts_of_token[2]);
        if role == "admin".to_string() {
        } else {
            return Ok(HttpResponse::BadRequest().finish());
        }
        let now = chrono::Utc::now();
        let format_now = format!("{}Z", create_time);
        let fixed_offset_datetime: DateTime<_> =
            DateTime::parse_from_str(&format_now, "%+").unwrap();

        let str_to_datetime: DateTime<Utc> = fixed_offset_datetime.with_timezone(&Utc);
        let duration = now - str_to_datetime;
        if duration.num_hours() > 1 {
            let tokenschema = TokenSchema {
                user_id: random_id.parse().unwrap(),
                user_role: "admin".to_string(),
                //  priv_key_path: self.priv_key_path.clone(),
                //  pub_key_path: self.pub_key_path.clone(),
            };
            let new_token = tokenschema.tokencreate().await;

            let token_value = match new_token {
                Ok(token) => token.token, // Returntoken içindeki String alan
                Err(e) => {
                    // Hata durumunda istemciye hata mesajı döndür
                    return Ok(HttpResponse::InternalServerError()
                        .json(format!("Token oluşturma hatası: {}", e)));
                }
            };

            println!("NEW TOKEN {:?}", token_value);
            let database_path = self.database.clone();
            let connect_database = database_path
                .connect()
                .expect("Failed To Connect DataBase )");

            let update_token = connect_database
                .execute(
                    "UPDATE users set token = ? where id = ?",
                    libsql::params![token_value.clone(), random_id.clone()],
                )
                .await;

            match update_token {
                Ok(rows_affected) => {
                    // If the query was successful, you can use rows_affected to check how many rows were modified
                    return Ok(HttpResponse::Ok().json("Token Updated"));
                }
                Err(e) => {
                    // If an error occurred, handle the error here
                    return Ok(HttpResponse::Ok().json("Failed To Update Token ."));
                }
            }
        }
        Ok(HttpResponse::Ok().finish())
    }
}

impl TokenUserTrait for TokenUser {
    async fn tokenusercreate(&self, db: web::Data<libsql::Database>) -> String {
        let home_dir = std::env::current_dir().expect("Failed to get home directory");
        let private_key_path = home_dir.join("private_key.pem");
        let public_key_path = home_dir.join("public_key.pem");

        // Create keys if they don't exist
        if !fs::exists(&private_key_path).unwrap_or(false)
            || !fs::exists(&public_key_path).unwrap_or(false)
        {
            println!("Creating Keys");
            if let Err(e) = File::create(&private_key_path) {
                eprintln!("Failed to create private key file: {}", e);
                return e.to_string();
            }
            if let Err(e) = File::create(&public_key_path) {
                eprintln!("Failed to create public key file: {}", e);
                return e.to_string();
            }
            KeysCreator.keyscreator().await;
        }

        let public_key_pem =
            fs::read_to_string(&public_key_path).expect("Failed to read public key");
        let public_key = RsaPublicKey::from_pkcs1_pem(&public_key_pem).unwrap();
        let mut range = rand::thread_rng();

        let conn = db.connect().expect("Failed to connect to database");

        loop {
            let time = chrono::Utc::now();
            let data_for_token = format!("{}.{:?}", self.id, time);

            // Encrypt
            let encrypted_token =
                public_key.encrypt(&mut range, Pkcs1v15Encrypt, data_for_token.as_bytes());
            let base64_encoded = match encrypted_token {
                Ok(token) => encode(&token),
                Err(e) => {
                    eprintln!("RSA encryption error: {}", e);
                    return "Encryption error".to_string();
                }
            };

            // Check uniqueness
            let check_token = conn
                .query(
                    "SELECT * FROM usertoken WHERE token = ?",
                    libsql::params![base64_encoded.clone()],
                )
                .await;

            match check_token {
                Ok(mut rows) => {
                    match rows.next().await {
                        Ok(Some(_row)) => {
                            println!("Duplicate token found, retrying...");
                            continue; // Retry
                        }
                        _ => {
                            let check_id = conn
                                .query(
                                    "SELECT * FROM usertoken WHERE id = ?",
                                    libsql::params![self.id],
                                )
                                .await;

                            match check_id {
                                Ok(mut row_id) => {
                                    match row_id.next().await {
                                        Ok(Some(_row_id)) => {
                                            println!("ID already has a generated token!");
                                            let update_token = conn
                                                .execute(
                                                    "UPDATE usertoken SET token = ? WHERE id = ?",
                                                    libsql::params![
                                                        base64_encoded.clone(),
                                                        self.id
                                                    ],
                                                )
                                                .await;
                                            match update_token {
                                                Ok(_updated_token) => {
                                                    return base64_encoded;
                                                }
                                                Err(_) => {
                                                    " Failed To Return Updated Token ".to_string();
                                                }
                                            }
                                            return "Token already exists".to_string();
                                            // Uygun bir dönüş eklenmeli
                                        }
                                        Ok(None) => {
                                            // ID bulunamadı, devam edebiliriz

                                            let result = conn.execute(
                                                "INSERT INTO usertoken (id, token) VALUES (?, ?)",
                                                libsql::params![self.id, base64_encoded.clone()],
                                            )
                                                .await;

                                            match result {
                                                Ok(_) => return base64_encoded,
                                                Err(e) => {
                                                    eprintln!("Veritabanına ekleme hatası: {}", e);
                                                    return "Veritabanı hatası".to_string();
                                                }
                                            }
                                        }
                                        Err(_) => {
                                            println!("Failed to get data by ID.");
                                            return "Query failed".to_string();
                                        }
                                    }
                                }
                                Err(e) => {
                                    eprintln!("Error: {}", e);
                                    return "Error".to_string();
                                }
                            }
                        }
                    }
                }
                Err(e) => {
                    eprintln!("Database query error: {}", e);
                    return "DB error".to_string();
                }
            }
        }
    }

    async fn tokengetstatistics(
        &self,
        db: web::Data<libsql::Database>,
    ) -> Result<TokenResponse, Error> {
        let conn = db.connect().expect(" Failed To Connect Database !");

        let statistics = conn
            .query(
                " SELECT token FROM usertoken WHERE id = ?",
                libsql::params![self.id],
            )
            .await;

        match statistics {
            Ok(mut row) => {
                if let Some(data) = row.next().await.expect("Failed Read Data") {
                    let token = TokenResponse {
                        token: data.get(0).unwrap(),
                    };
                    Ok(token)
                } else {
                    Err(actix_web::error::ErrorNotFound("No Token For This User ID"))
                }
            }
            Err(e) => Err(actix_web::error::ErrorInternalServerError(e)),
        }
    }

    async fn tokenpersonal(&self, db: web::Data<libsql::Database>) -> String {
        let home_dir = std::env::current_dir().expect("Failed to get home directory");
        let private_key_path = home_dir.join("private_key.pem");
        let public_key_path = home_dir.join("public_key.pem");

        // Create keys if they don't exist
        if !fs::exists(&private_key_path).unwrap_or(false)
            || !fs::exists(&public_key_path).unwrap_or(false)
        {
            println!("Creating Keys");
            if let Err(e) = File::create(&private_key_path) {
                eprintln!("Failed to create private key file: {}", e);
                return e.to_string();
            }
            if let Err(e) = File::create(&public_key_path) {
                eprintln!("Failed to create public key file: {}", e);
                return e.to_string();
            }
            KeysCreator.keyscreator().await;
        }

        let public_key_pem =
            fs::read_to_string(&public_key_path).expect("Failed to read public key");
        let public_key = RsaPublicKey::from_pkcs1_pem(&public_key_pem).unwrap();
        let mut range = rand::thread_rng();

        let conn = db.connect().expect("Failed to connect to database");
        loop {
            let time = chrono::Utc::now();
            let data_for_token = format!("{}.{:?}", self.id, time);

            // Encrypt
            let encrypted_token =
                public_key.encrypt(&mut range, Pkcs1v15Encrypt, data_for_token.as_bytes());
            let base64_encoded = match encrypted_token {
                Ok(token) => encode(&token),
                Err(e) => {
                    eprintln!("RSA encryption error: {}", e);
                    return "Encryption error".to_string();
                }
            };

            // Check uniqueness
            let check_token = conn
                .query(
                    "SELECT * FROM usertoken WHERE token = ?",
                    libsql::params![base64_encoded.clone()],
                )
                .await;

            match check_token {
                Ok(mut rows) => {
                    match rows.next().await {
                        Ok(Some(_row)) => {
                            println!("Duplicate token found, retrying...");
                            continue; // Retry
                        }
                        _ => {
                            let check_limit = conn
                                .query(
                                    "SELECT token_usage FROM limits WHERE id = ?",
                                    libsql::params![self.id],
                                )
                                .await;

                            match check_limit {
                                Ok(mut rows) => {
                                    if let Some(row) =
                                        rows.next().await.expect(" Failed Read Data ...")
                                    {
                                        let token_usage: i64 = row.get(0).unwrap_or(0);
                                        let updated_usage = token_usage + 1;
                                        conn.execute(
                                            "UPDATE limits SET token_usage = ? WHERE id = ?",
                                            libsql::params![updated_usage, self.id],
                                        )
                                        .await;

                                        conn.execute(
                                            "INSERT INTO createdtokens (id,token) VALUES (?,?)",
                                            libsql::params![self.id, base64_encoded.clone()],
                                        )
                                        .await;
                                        return base64_encoded;
                                    } else {
                                        let result = conn.execute("INSERT INTO limits (id, token_usage, login_usage, signup_usage) VALUES (?, ?, ?, ?)", libsql::params![self.id, 1, 0, 0]).await;
                                        println!(" Row Yoxdu .");
                                        match result {
                                            Ok(_) => {
                                                conn.execute(
                                            "INSERT INTO createdtokens (id,token) VALUES (?,?)",
                                            libsql::params![self.id, base64_encoded.clone()],
                                        )
                                        .await;
                                                return base64_encoded;
                                            }
                                            Err(e) => {
                                                eprintln!("Error Occured While Inserting New Limit : {:?}", e);
                                            }
                                        }
                                    }
                                }
                                Err(e) => {
                                    // Database query error
                                    eprintln!("Database errora: {}", e);
                                }
                            }
                        }
                    }
                }
                Err(e) => {
                    eprintln!("Database query error: {}", e);
                    return "DB error".to_string();
                }
            }
        }
    }
}

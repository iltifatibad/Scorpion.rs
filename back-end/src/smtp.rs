use actix_web::{post, web, App, Error, HttpResponse, HttpServer, Responder};
use lettre::message::header::ContentType;
use lettre::transport::smtp::authentication::Credentials;
use lettre::{Message, SmtpTransport, Transport};
use rand::Rng;
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone)]
pub struct EmailRequest {
    pub email: String,
}

pub trait Verification {
    async fn send_verification(
        &self,
        db: web::Data<libsql::Database>,
    ) -> Result<HttpResponse, Error>;
}

impl Verification for EmailRequest {
    async fn send_verification(
        &self,
        db: web::Data<libsql::Database>,
    ) -> Result<HttpResponse, Error> {
        let smtp_host = "smtp.gmail.com";
        let smtp_port = 465;
        let sender_email = "iltifatibad@gmail.com"; // Gmail adresiniz
        let smtp_password = "eiou sghu lyuo kydj".to_string();
        println!("EMAIL : {}", self.email.clone());
        let receiver_email = self.email.clone();

        // Rastgele doğrulama kodu (örnek)
        let verification_code: String = (0..6)
            .map(|_| rand::thread_rng().gen_range(0..=9).to_string())
            .collect();
        // Gerçek uygulamada rastgele oluştur

        // E-posta mesajı
        let email = match Message::builder()
            .from(sender_email.parse().unwrap())
            .to(receiver_email
                .parse()
                .map_err(|_| "Invalid receiver email")
                .unwrap())
            .subject("Doğrulama Kodu")
            // .header(ContentType::TEXT_PLAIN)
            .header(
                ContentType::parse("text/plain; charset=utf-8")
                    .map_err(|_| "Invalid Content-Type")
                    .unwrap(),
            )
            // .body(format!("Doğrulama kodunuz: {}", verification_code))
            .body(String::from(format!(
                "Doğrulama kodunuz: {}",
                verification_code
            ))) {
            Ok(email) => email,
            Err(_) => return Ok(HttpResponse::BadRequest().body("Failed to build email")),
        };

        // SMTP ayarları
        let creds = Credentials::new(sender_email.to_string(), smtp_password);
        let mailer = match SmtpTransport::relay(smtp_host) {
            Ok(transport) => transport.port(smtp_port).credentials(creds).build(),
            Err(_) => {
                return Ok(HttpResponse::InternalServerError().body("Failed to configure SMTP"))
            }
        };

        // E-posta gönderme
        match mailer.send(&email) {
            Ok(_) => {
                let conn = db
                    .connect()
                    .expect(" Failed To Connect DB While Inserting OTP ");
                conn.execute(
                    "UPDATE users SET OTP = ? WHERE email = ?",
                    libsql::params![verification_code, self.email.clone()],
                )
                .await
                .unwrap();
                Ok(HttpResponse::Ok().body("E-posta gönderildi!"))
            }
            Err(e) => {
                Ok(HttpResponse::InternalServerError()
                    .body(format!("E-posta gönderilemedi: {}", e)))
            }
        }
    }
}

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class TestBcrypt {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        System.out.println(encoder.matches("12345", "$2a$10$XJsGU.EMZS3qCfKwwEn29O31hxM8A5yo6.be45vzgqRaWtUgMMaSO"));
    }
}

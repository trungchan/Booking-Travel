package com.vti.configuration.Jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * Tạo và kiểm tra JWT (HS256).
 * Secret đọc từ cấu hình app.jwt.secret (biến môi trường APP_JWT_SECRET), không hard-code.
 */
@Component
public class JwtTokenUtils {

    private static final String CLAIM_ROLE = "role";
    private static final String CLAIM_USER_ID = "uid";

    private final SecretKey key;
    private final long expirationMs;

    public JwtTokenUtils(@Value("${app.jwt.secret}") String secret,
                         @Value("${app.jwt.expiration-ms}") long expirationMs) {
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException("app.jwt.secret (APP_JWT_SECRET) phải dài tối thiểu 32 ký tự");
        }
        this.key = Keys.hmacShaKeyFor(bytes);
        this.expirationMs = expirationMs;
    }

    public String generateToken(int userId, String userName, String role) {
        Date now = new Date();
        return Jwts.builder()
                .setSubject(userName)
                .claim(CLAIM_USER_ID, userId)
                .claim(CLAIM_ROLE, role)
                .setIssuer("booking-travel")
                .setIssuedAt(now)
                .setExpiration(new Date(now.getTime() + expirationMs))
                .signWith(key)
                .compact();
    }

    /** Trả về username nếu token hợp lệ (đúng chữ ký, chưa hết hạn), ngược lại trả null. */
    public String getValidUserName(String token) {
        try {
            Claims claims = Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody();
            return claims.getSubject();
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }
}

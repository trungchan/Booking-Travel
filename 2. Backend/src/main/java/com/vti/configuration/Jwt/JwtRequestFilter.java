package com.vti.configuration.Jwt;

import com.vti.service.UserService;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

/**
 * Đọc header "Authorization: Bearer <token>".
 * Token hợp lệ → gắn user (kèm quyền ADMIN/USER) vào SecurityContext.
 * Token thiếu / sai / hết hạn → bỏ qua; nếu API cần đăng nhập thì Spring Security trả 401.
 */
@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    private static final String BEARER = "Bearer ";

    private final JwtTokenUtils jwtUtils;
    private final UserService userService;

    public JwtRequestFilter(JwtTokenUtils jwtUtils, UserService userService) {
        this.jwtUtils = jwtUtils;
        this.userService = userService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith(BEARER)
                && SecurityContextHolder.getContext().getAuthentication() == null) {
            String userName = jwtUtils.getValidUserName(header.substring(BEARER.length()).trim());
            if (userName != null) {
                try {
                    UserDetails user = userService.loadUserByUsername(userName);
                    UsernamePasswordAuthenticationToken auth =
                            new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                } catch (UsernameNotFoundException ignored) {
                    // user đã bị xoá → coi như chưa đăng nhập
                }
            }
        }
        chain.doFilter(request, response);
    }
}

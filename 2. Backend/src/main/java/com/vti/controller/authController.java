package com.vti.controller;

import com.vti.configuration.Jwt.JwtTokenUtils;
import com.vti.dto.LoginD;
import com.vti.dto.LoginRequest;
import com.vti.service.IUserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/v1/auth")
public class authController {

    private final IUserService userService;
    private final JwtTokenUtils jwtTokenUtils;
    private final AuthenticationManager authenticationManager;

    public authController(IUserService userService, JwtTokenUtils jwtTokenUtils, AuthenticationManager authenticationManager) {
        this.userService = userService;
        this.jwtTokenUtils = jwtTokenUtils;
        this.authenticationManager = authenticationManager;
    }

    /** Sai tên đăng nhập / mật khẩu → AuthenticationException → 401 (GlobalExceptionHandler). */
    @PostMapping("/login")
    public ResponseEntity<LoginD> login(@Valid @RequestBody LoginRequest request) {
        String userName = request.getUserName().trim();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(userName, request.getPassword()));
        LoginD loginD = userService.findByUserName(userName);
        loginD.setToken(jwtTokenUtils.generateToken(loginD.getId(), loginD.getUserName(), loginD.getRole().name()));
        return ResponseEntity.ok(loginD);
    }
}

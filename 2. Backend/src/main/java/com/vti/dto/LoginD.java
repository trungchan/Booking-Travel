package com.vti.dto;

import com.vti.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Kết quả đăng nhập trả cho FE: { id, userName, role, token } */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginD {
    private int id;
    private String userName;
    private Role role;
    private String token;
}

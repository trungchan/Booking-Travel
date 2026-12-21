package com.vti.form;

import com.vti.entity.User;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Pattern;
import javax.validation.constraints.Size;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserFromForCreating {
    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 4, max = 50)
    private String userName;

    @Pattern(regexp = "^0\\d{9,10}$", message = "Số điện thoại không hợp lệ")
    private String phone;

    @NotBlank
    @Size(min = 6, max = 100)
    private String password;

    /** Bỏ qua giá trị gửi lên: đăng ký công khai luôn là USER. */
    private String role;

    public User toAccount() {
        return new User(email.trim(), userName.trim(), phone, password);
    }
}

package com.vti.service;

import com.vti.dto.LoginD;
import com.vti.entity.Role;
import com.vti.entity.User;
import com.vti.exception.BadRequestException;
import com.vti.exception.NotFoundException;
import com.vti.form.UserFromForCreating;
import com.vti.repository.IUserRepository;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService implements IUserService {

    private final IUserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UserService(IUserRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public List<User> getAllUsers() {
        return repository.findAll();
    }

    @Override
    public LoginD findByUserName(String userName) {
        User user = repository.findByUserName(userName)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng " + userName));
        LoginD loginD = new LoginD();
        loginD.setId(user.getId());
        loginD.setUserName(user.getUserName());
        loginD.setRole(user.getRole());
        return loginD;
    }

    @Override
    public User getUserById(int id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng #" + id));
    }

    @Override
    public User createUserRegister(UserFromForCreating form) {
        if (repository.findByUserName(form.getUserName().trim()).isPresent()) {
            throw new BadRequestException("Tên đăng nhập đã tồn tại.");
        }
        if (repository.existsByEmail(form.getEmail().trim())) {
            throw new BadRequestException("Email đã được sử dụng.");
        }
        User user = form.toAccount();
        user.setPassword(passwordEncoder.encode(form.getPassword()));
        // Đăng ký công khai luôn là USER, không cho tự đặt quyền ADMIN
        user.setRole(Role.USER);
        return repository.save(user);
    }

    @Override
    public UserDetails loadUserByUsername(String userName) throws UsernameNotFoundException {
        User user = repository.findByUserName(userName)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userName));
        return new org.springframework.security.core.userdetails.User(
                user.getUserName(), user.getPassword(), AuthorityUtils.createAuthorityList(user.getRole().name()));
    }
}

package com.vti.controller;

import com.vti.form.UserFromForCreating;
import com.vti.service.IUserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/v1/Registers")
public class UserRegisterController {

    private final IUserService service;

    public UserRegisterController(IUserService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<String> createUserRegister(@Valid @RequestBody UserFromForCreating form) {
        service.createUserRegister(form);
        return new ResponseEntity<>("Create successfully!", HttpStatus.CREATED);
    }
}

package com.vti.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Điểm đi: { id, name } (bỏ danh sách tour lồng bên trong cho nhẹ và tránh lỗi lazy-load) */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeparturesDTO {
    private int id;
    private String name;
}

package com.vti.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Điểm đến: { id, name, status: Domestic | Foreign } */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DestinationsDTO {
    private int id;
    private String name;
    private String status;
}

package com.vti.form;

import com.vti.entity.Departures;
import com.vti.entity.Destinations;
import com.vti.entity.Tours;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import javax.validation.constraints.DecimalMax;
import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Positive;
import javax.validation.constraints.Size;
import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ToursFormForCreateOrUpdating {
    private int id;
    @NotBlank
    @Size(max = 400)
    private String name;
    @Size(max = 500)
    private String imageUrl;
    @NotNull
    @DecimalMin("0") @DecimalMax("5")
    private Double ratting;
    @NotNull
    @DecimalMin("0") @DecimalMax("100")
    private Double discount;
    @NotNull
    private Date arrival;
    @NotNull
    private Date leaving;
    @NotBlank
    @Size(max = 500)
    private String description;
    @NotNull
    @Positive
    private Double price;
    @NotNull
    private Tours.Status status;
    @Positive
    private int departuresId;
    @Positive
    private int destinationsId;

    public Tours toTours() {
        // Bản cũ dùng nhầm departuresId cho điểm đến
        Tours tours = new Tours(name, imageUrl, ratting, discount, arrival, leaving, description, price, status,
                new Departures(departuresId), new Destinations(destinationsId));
        tours.setId(id);
        return tours;
    }
}

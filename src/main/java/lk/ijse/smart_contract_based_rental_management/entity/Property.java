package lk.ijse.smart_contract_based_rental_management.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "properties")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Property {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "unit_name", nullable = false)
    private String unitName;

    @Column(nullable = false)
    private String floor;

    @Column(nullable = false)
    private String type;

    @Column(name = "monthly_rent", nullable = false)
    private Double monthlyRent;

    @Column(length = 500)
    private String address;

    @Column(nullable = false)
    private String status;
}

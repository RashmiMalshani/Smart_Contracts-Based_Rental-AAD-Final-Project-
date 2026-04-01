package lk.ijse.smart_contract_based_rental_management.repo;

import lk.ijse.smart_contract_based_rental_management.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface PropertyRepo extends JpaRepository<Property, Long> {

    @Query(value = "SELECT COUNT(p) FROM Payment p",nativeQuery = true)
    Long countPayment();
}

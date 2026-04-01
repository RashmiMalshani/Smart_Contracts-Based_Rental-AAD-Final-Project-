package lk.ijse.smart_contract_based_rental_management.repo;

import lk.ijse.smart_contract_based_rental_management.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface PaymentRepo extends JpaRepository<Payment, Long> {

    @Query("SELECT p FROM Payment p WHERE p.tenant.id = :tenantId AND p.property.id = :propertyId " +
           "AND p.date BETWEEN :startDate AND :endDate AND LOWER(p.status) = 'paid'")
    List<Payment> findPaidPaymentsForPeriod(@Param("tenantId") Long tenantId,
                                            @Param("propertyId") Long propertyId,
                                            @Param("startDate") LocalDate startDate,
                                            @Param("endDate") LocalDate endDate);
}

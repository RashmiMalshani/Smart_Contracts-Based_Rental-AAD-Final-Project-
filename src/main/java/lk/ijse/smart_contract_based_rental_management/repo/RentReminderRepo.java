package lk.ijse.smart_contract_based_rental_management.repo;

import lk.ijse.smart_contract_based_rental_management.entity.RentReminder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RentReminderRepo extends JpaRepository<RentReminder, Long> {

    @Query("SELECT r FROM RentReminder r WHERE r.contract.id = :contractId AND r.dueDate = :dueDate")
    Optional<RentReminder> findByContractIdAndDueDate(@Param("contractId") Long contractId, @Param("dueDate") LocalDate dueDate);

    @Query("SELECT r FROM RentReminder r WHERE r.status = 'PENDING' ORDER BY r.dueDate ASC")
    List<RentReminder> findAllPending();

    @Query("SELECT r FROM RentReminder r JOIN FETCH r.contract c JOIN FETCH c.tenant JOIN FETCH c.property ORDER BY r.dueDate DESC")
    List<RentReminder> findAllWithDetails();
}

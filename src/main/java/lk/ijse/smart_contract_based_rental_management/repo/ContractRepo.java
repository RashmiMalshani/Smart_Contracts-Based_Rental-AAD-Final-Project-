package lk.ijse.smart_contract_based_rental_management.repo;

import lk.ijse.smart_contract_based_rental_management.entity.Contract;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ContractRepo extends JpaRepository<Contract, Long> {

    @Query("SELECT c FROM Contract c JOIN FETCH c.tenant JOIN FETCH c.property " +
           "WHERE c.status = 'Active' AND c.startDate <= :today AND c.endDate >= :today")
    List<Contract> findActiveContracts(@Param("today") LocalDate today);
}

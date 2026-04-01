package lk.ijse.smart_contract_based_rental_management.repo;

import lk.ijse.smart_contract_based_rental_management.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TenantRepo extends JpaRepository<Tenant, Long> {
    Optional<Tenant> findByNic(String nic);
}

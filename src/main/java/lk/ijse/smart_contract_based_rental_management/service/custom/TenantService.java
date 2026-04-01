package lk.ijse.smart_contract_based_rental_management.service.custom;

import lk.ijse.smart_contract_based_rental_management.dto.TenantDTO;

import java.util.List;

public interface TenantService {
    TenantDTO saveTenant(TenantDTO tenantDTO);
    TenantDTO updateTenant(Long id, TenantDTO tenantDTO);
    void deleteTenant(Long id);
    TenantDTO getTenantById(Long id);
    List<TenantDTO> getAllTenants();
}

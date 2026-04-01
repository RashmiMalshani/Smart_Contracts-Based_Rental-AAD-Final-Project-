package lk.ijse.smart_contract_based_rental_management.service.impl;

import lk.ijse.smart_contract_based_rental_management.dto.TenantDTO;
import lk.ijse.smart_contract_based_rental_management.entity.Tenant;
import lk.ijse.smart_contract_based_rental_management.exception.CustomException;
import lk.ijse.smart_contract_based_rental_management.repo.TenantRepo;
import lk.ijse.smart_contract_based_rental_management.service.custom.TenantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TenantServiceImpl implements TenantService {

    private final TenantRepo tenantRepo;

    @Override
    public TenantDTO saveTenant(TenantDTO dto) {
        if(tenantRepo.findByNic(dto.getNic()).isPresent()) {
            throw new CustomException("Tenant with this NIC already exists!");
        }
        Tenant tenant = new Tenant(null, dto.getFullName(), dto.getNic(), dto.getPhone(), dto.getEmail(), dto.getPermanentAddress(), dto.getEmergencyContact());
        tenant = tenantRepo.save(tenant);
        return mapToDTO(tenant);
    }

    @Override
    public TenantDTO updateTenant(Long id, TenantDTO dto) {
        Tenant tenant = tenantRepo.findById(id).orElseThrow(() -> new CustomException("Tenant not found"));
        tenant.setFullName(dto.getFullName());
        tenant.setPhone(dto.getPhone());
        tenant.setEmail(dto.getEmail());
        tenant.setPermanentAddress(dto.getPermanentAddress());
        tenant.setEmergencyContact(dto.getEmergencyContact());
        return mapToDTO(tenantRepo.save(tenant));
    }

    @Override
    public void deleteTenant(Long id) {
        if(!tenantRepo.existsById(id)) throw new CustomException("Tenant not found");
        tenantRepo.deleteById(id);
    }

    @Override
    public TenantDTO getTenantById(Long id) {
        return tenantRepo.findById(id).map(this::mapToDTO).orElseThrow(() -> new CustomException("Tenant not found"));
    }

    @Override
    public List<TenantDTO> getAllTenants() {
        return tenantRepo.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private TenantDTO mapToDTO(Tenant t) {
        return new TenantDTO(t.getId(), t.getFullName(), t.getNic(), t.getPhone(), t.getEmail(), t.getPermanentAddress(), t.getEmergencyContact());
    }
}

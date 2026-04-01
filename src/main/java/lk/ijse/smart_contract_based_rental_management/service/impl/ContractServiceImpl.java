package lk.ijse.smart_contract_based_rental_management.service.impl;

import lk.ijse.smart_contract_based_rental_management.dto.ContractDTO;
import lk.ijse.smart_contract_based_rental_management.dto.PropertyDTO;
import lk.ijse.smart_contract_based_rental_management.dto.TenantDTO;
import lk.ijse.smart_contract_based_rental_management.entity.Contract;
import lk.ijse.smart_contract_based_rental_management.entity.Property;
import lk.ijse.smart_contract_based_rental_management.entity.Tenant;
import lk.ijse.smart_contract_based_rental_management.exception.CustomException;
import lk.ijse.smart_contract_based_rental_management.repo.ContractRepo;
import lk.ijse.smart_contract_based_rental_management.repo.PropertyRepo;
import lk.ijse.smart_contract_based_rental_management.repo.TenantRepo;
import lk.ijse.smart_contract_based_rental_management.service.custom.ContractService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ContractServiceImpl implements ContractService {

    private final ContractRepo contractRepo;
    private final TenantRepo tenantRepo;
    private final PropertyRepo propertyRepo;
    private final lk.ijse.smart_contract_based_rental_management.repo.RentReminderRepo rentReminderRepo;

    @Override
    public ContractDTO saveContract(ContractDTO dto) {
        Tenant tenant = tenantRepo.findById(dto.getTenantId()).orElseThrow(() -> new CustomException("Tenant not found"));
        Property property = propertyRepo.findById(dto.getPropertyId()).orElseThrow(() -> new CustomException("Property not found"));
        
        Contract contract = new Contract(null, tenant, property, dto.getMonthlyRent(), dto.getStartDate(), dto.getEndDate(), dto.getDeposit(), dto.getPenaltyRate(), dto.getSpecialConditions(), dto.getStatus());
        contract = contractRepo.save(contract);

        lk.ijse.smart_contract_based_rental_management.entity.RentReminder reminder = new lk.ijse.smart_contract_based_rental_management.entity.RentReminder();
        reminder.setContract(contract);
        reminder.setDueDate(contract.getStartDate());
        reminder.setDaysOverdue(0);
        reminder.setEmailSent(false);
        reminder.setStatus("PENDING");
        rentReminderRepo.save(reminder);

        return mapToDTO(contract);
    }

    @Override
    public ContractDTO updateContract(Long id, ContractDTO dto) {
        Contract contract = contractRepo.findById(id).orElseThrow(() -> new CustomException("Contract not found"));
        Tenant tenant = tenantRepo.findById(dto.getTenantId()).orElseThrow(() -> new CustomException("Tenant not found"));
        Property property = propertyRepo.findById(dto.getPropertyId()).orElseThrow(() -> new CustomException("Property not found"));
        
        contract.setTenant(tenant);
        contract.setProperty(property);
        contract.setMonthlyRent(dto.getMonthlyRent());
        contract.setStartDate(dto.getStartDate());
        contract.setEndDate(dto.getEndDate());
        contract.setDeposit(dto.getDeposit());
        contract.setPenaltyRate(dto.getPenaltyRate());
        contract.setSpecialConditions(dto.getSpecialConditions());
        contract.setStatus(dto.getStatus());
        
        return mapToDTO(contractRepo.save(contract));
    }

    @Override
    public void deleteContract(Long id) {
        if(!contractRepo.existsById(id)) throw new CustomException("Contract not found");
        contractRepo.deleteById(id);
    }

    @Override
    public ContractDTO getContractById(Long id) {
        return contractRepo.findById(id).map(this::mapToDTO).orElseThrow(() -> new CustomException("Contract not found"));
    }

    @Override
    public List<ContractDTO> getAllContracts() {
        return contractRepo.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private ContractDTO mapToDTO(Contract c) {
        TenantDTO tenantDTO = new TenantDTO(c.getTenant().getId(), c.getTenant().getFullName(), c.getTenant().getNic(), c.getTenant().getPhone(), c.getTenant().getEmail(), c.getTenant().getPermanentAddress(), c.getTenant().getEmergencyContact());
        PropertyDTO propertyDTO = new PropertyDTO(c.getProperty().getId(), c.getProperty().getUnitName(), c.getProperty().getFloor(), c.getProperty().getType(), c.getProperty().getMonthlyRent(), c.getProperty().getAddress(), c.getProperty().getStatus());
        
        return new ContractDTO(c.getId(), c.getTenant().getId(), c.getProperty().getId(), c.getMonthlyRent(), c.getStartDate(), c.getEndDate(), c.getDeposit(), c.getPenaltyRate(), c.getSpecialConditions(), c.getStatus(), tenantDTO, propertyDTO);
    }
}

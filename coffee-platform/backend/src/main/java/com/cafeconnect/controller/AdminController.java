package com.cafeconnect.controller;

import com.cafeconnect.entity.PlatformRecord;
import com.cafeconnect.entity.User;
import com.cafeconnect.repository.PlatformRecordRepository;
import com.cafeconnect.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;

@RestController
@RequestMapping("/admin")
public class AdminController {
  private final UserRepository users; private final PlatformRecordRepository records; private final ObjectMapper json;
  public AdminController(UserRepository users, PlatformRecordRepository records, ObjectMapper json) { this.users=users; this.records=records; this.json=json; }
  private void requireAdmin(Authentication auth) { if (auth == null || !(auth.getPrincipal() instanceof String email) || users.findByEmail(email).map(User::getRole).orElse(null) != User.Role.ADMIN) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator access is required"); }
  private Map<String,Object> user(User u) { Map<String,Object> m=new LinkedHashMap<>(); m.put("id",u.getId());m.put("firstName",u.getFirstName());m.put("lastName",u.getLastName());m.put("email",u.getEmail());m.put("phone",u.getPhone());m.put("role",u.getRole().name());m.put("status",u.getStatus());m.put("createdAt",u.getCreatedAt());m.put("passwordReset",false);return m; }
  private Map<String,Object> cafe(PlatformRecord r) { try { Map<String,Object> m=json.readValue(r.getPayload(),new TypeReference<>(){});m.put("id",r.getId());m.putIfAbsent("cafeName",m.get("name"));if(r.getUserId()!=null)users.findById(Long.valueOf(r.getUserId())).ifPresent(owner->{m.put("ownerName",owner.getFirstName()+" "+owner.getLastName());m.put("ownerEmail",owner.getEmail());});return m;}catch(Exception e){throw new IllegalStateException(e);} }
  @GetMapping("/dashboard-summary") public Map<String,Object> summary(Authentication auth) { requireAdmin(auth); List<User> list=users.findAll(); return Map.of("totalUsers",list.size(),"approvedUsers",list.stream().filter(u->"APPROVED".equalsIgnoreCase(u.getStatus())).count(),"pendingUsers",list.stream().filter(u->"PENDING".equalsIgnoreCase(u.getStatus())).count(),"rejectedUsers",list.stream().filter(u->"REJECTED".equalsIgnoreCase(u.getStatus())).count(),"totalCafes",records.findByTypeOrderByCreatedAtDesc("cafe").size(),"totalCustomers",list.stream().filter(u->u.getRole()==User.Role.CUSTOMER).count(),"totalCafeOwners",list.stream().filter(u->u.getRole()==User.Role.CAFE_OWNER).count()); }
  @GetMapping("/users") public List<Map<String,Object>> allUsers(Authentication auth) { requireAdmin(auth); return users.findAll().stream().map(this::user).toList(); }
  @GetMapping("/pending-requests") public List<Map<String,Object>> pending(Authentication auth) { requireAdmin(auth); return users.findAll().stream().filter(u->"PENDING".equalsIgnoreCase(u.getStatus())).map(this::user).toList(); }
  @GetMapping("/cafes") public List<Map<String,Object>> cafes(Authentication auth) { requireAdmin(auth); return records.findByTypeOrderByCreatedAtDesc("cafe").stream().map(this::cafe).toList(); }
  @PostMapping("/approve/{id}") public ResponseEntity<String> approve(@PathVariable Long id, Authentication auth) { requireAdmin(auth); return users.findById(id).map(u->{u.setStatus("APPROVED");users.save(u);return ResponseEntity.ok("Registration approved");}).orElseGet(()->ResponseEntity.notFound().build()); }
  @PostMapping("/reject/{id}") public ResponseEntity<String> reject(@PathVariable Long id, Authentication auth) { requireAdmin(auth); return users.findById(id).map(u->{u.setStatus("REJECTED");users.save(u);return ResponseEntity.ok("Registration rejected");}).orElseGet(()->ResponseEntity.notFound().build()); }
}

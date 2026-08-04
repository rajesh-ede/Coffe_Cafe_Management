package com.cafeconnect.controller;

import com.cafeconnect.entity.PlatformRecord;
import com.cafeconnect.entity.User;
import com.cafeconnect.repository.PlatformRecordRepository;
import com.cafeconnect.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping
public class PlatformController {
  private final PlatformRecordRepository records; private final UserRepository users; private final ObjectMapper json;
  public PlatformController(PlatformRecordRepository records, UserRepository users, ObjectMapper json) { this.records=records; this.users=users; this.json=json; }
  private Map<String,Object> map(PlatformRecord r) { try { Map<String,Object> result=json.readValue(r.getPayload(),new TypeReference<>(){}); result.put("id",r.getId()); result.putIfAbsent("cafeId",r.getCafeId()); result.putIfAbsent("userId",r.getUserId()); result.put("createdAt",r.getCreatedAt()); if ("cafe".equals(r.getType())) { Object name = result.getOrDefault("cafeName", result.get("name")); if (name != null) { result.put("cafeName", name); result.putIfAbsent("name", name); } result.putIfAbsent("city", "Bengaluru"); } return result; } catch(Exception e){ throw new IllegalStateException(e); } }
  private List<Map<String,Object>> all(String type){ return records.findByTypeOrderByCreatedAtDesc(type).stream().map(this::map).toList(); }
  private List<Map<String,Object>> cafe(String type,String id){ return records.findByTypeAndCafeIdOrderByCreatedAtDesc(type,id).stream().map(this::map).toList(); }
  private List<Map<String,Object>> user(String type,String id){ return records.findByTypeAndUserIdOrderByCreatedAtDesc(type,id).stream().map(this::map).toList(); }
  private Map<String,Object> save(String type, Map<String,Object> body) { try { PlatformRecord r=new PlatformRecord(); r.setType(type); r.setCafeId(value(body,"cafeId")); r.setUserId(first(body,"userId","customerId","ownerId")); r.setPayload(json.writeValueAsString(body)); return map(records.save(r)); } catch(Exception e){throw new IllegalArgumentException("Invalid request body",e);} }
  private String value(Map<String,Object>b,String key){Object v=b.get(key);return v==null?null:String.valueOf(v);} private String first(Map<String,Object>b,String...keys){for(String k:keys){String v=value(b,k);if(v!=null&&!v.isBlank())return v;}return null;}
  private ResponseEntity<?> update(Long id,Map<String,Object> body){return records.findById(id).<ResponseEntity<?>>map(r->{try{Map<String,Object> merged=map(r);merged.putAll(body);r.setCafeId(value(merged,"cafeId"));r.setUserId(first(merged,"userId","customerId","ownerId"));r.setPayload(json.writeValueAsString(merged));return ResponseEntity.ok(map(records.save(r)));}catch(Exception e){return ResponseEntity.badRequest().body(Map.of("error","Invalid request body"));}}).orElseGet(()->ResponseEntity.notFound().build());}
  private ResponseEntity<?> remove(Long id){if(!records.existsById(id))return ResponseEntity.notFound().build();records.deleteById(id);return ResponseEntity.noContent().build();}

  @GetMapping("/cafe") public List<Map<String,Object>> cafes(){return all("cafe");}
  @GetMapping("/cafe/{id}") public ResponseEntity<?> cafe(@PathVariable Long id){return records.findById(id).filter(r->r.getType().equals("cafe")).<ResponseEntity<?>>map(r->ResponseEntity.ok(map(r))).orElseGet(()->ResponseEntity.notFound().build());}
  @GetMapping("/cafe/owner/{ownerId}") public List<Map<String,Object>> ownerCafes(@PathVariable String ownerId){return user("cafe",ownerId);}
  @PostMapping({"/cafe/register","/cafes/details"}) public ResponseEntity<?> createCafe(@RequestBody Map<String,Object> body){return ResponseEntity.status(HttpStatus.CREATED).body(save("cafe",body));}
  @PutMapping("/cafe/{id}") public ResponseEntity<?> updateCafe(@PathVariable Long id,@RequestBody Map<String,Object>b){return update(id,b);}
  @DeleteMapping("/cafe/{id}") public ResponseEntity<?> deleteCafe(@PathVariable Long id){return remove(id);}

  @GetMapping({"/menu","/menu/cafe/{cafeId}","/cafe/{cafeId}/menu"}) public List<Map<String,Object>> menu(@PathVariable(required=false) String cafeId){return cafeId==null?all("menu"):cafe("menu",cafeId);}
  @PostMapping({"/menu","/menu/cafe/{cafeId}"}) public ResponseEntity<?> addMenu(@PathVariable(required=false) String cafeId,@RequestBody Map<String,Object>b){if(cafeId!=null)b.put("cafeId",cafeId);return ResponseEntity.status(HttpStatus.CREATED).body(save("menu",b));}
  @PutMapping("/menu/{id}") public ResponseEntity<?> editMenu(@PathVariable Long id,@RequestBody Map<String,Object>b){return update(id,b);}
  @DeleteMapping("/menu/{id}") public ResponseEntity<?> deleteMenu(@PathVariable Long id){return remove(id);}

  @GetMapping("/tables/cafe/{cafeId}") public List<Map<String,Object>> tables(@PathVariable String cafeId){return cafe("table",cafeId);}
  @PostMapping("/tables") public ResponseEntity<?> addTable(@RequestBody Map<String,Object>b){return ResponseEntity.status(HttpStatus.CREATED).body(save("table",b));}
  @PutMapping("/tables/{id}") public ResponseEntity<?> editTable(@PathVariable Long id,@RequestBody Map<String,Object>b){return update(id,b);}
  @DeleteMapping("/tables/{id}") public ResponseEntity<?> deleteTable(@PathVariable Long id){return remove(id);}

  @GetMapping("/staff/cafe/{cafeId}") public List<Map<String,Object>> staff(@PathVariable String cafeId){return cafe("staff",cafeId);}
  @PostMapping("/staff/cafe/{cafeId}") public ResponseEntity<?> addStaff(@PathVariable String cafeId,@RequestBody Map<String,Object>b){b.put("cafeId",cafeId);return ResponseEntity.status(HttpStatus.CREATED).body(save("staff",b));}
  @PutMapping("/staff/{id}") public ResponseEntity<?> editStaff(@PathVariable Long id,@RequestBody Map<String,Object>b){return update(id,b);}
  @DeleteMapping("/staff/{id}") public ResponseEntity<?> deleteStaff(@PathVariable Long id){return remove(id);}

  @GetMapping("/cart/user/{userId}") public List<Map<String,Object>> cart(@PathVariable String userId){return user("cart",userId);}
  @PostMapping("/cart/add") public ResponseEntity<?> addCart(@RequestBody Map<String,Object>b){
    String userId = first(b,"userId","customerId"); String itemId = first(b,"itemId","menuItemId");
    for (PlatformRecord record : records.findByTypeAndUserIdOrderByCreatedAtDesc("cart", userId)) {
      Map<String,Object> existing = map(record);
      if (Objects.equals(first(existing,"itemId","menuItemId"), itemId)) {
        int quantity = ((Number) existing.getOrDefault("quantity", 0)).intValue() + 1;
        existing.put("quantity", quantity);
        return update(record.getId(), existing);
      }
    }
    b.put("quantity", ((Number) b.getOrDefault("quantity", 1)).intValue());
    return ResponseEntity.status(HttpStatus.CREATED).body(save("cart",b));
  }
  @PutMapping("/cart/update") public ResponseEntity<?> updateCart(@RequestBody Map<String,Object>b){Object id=b.get("id");return id==null?ResponseEntity.badRequest().body(Map.of("error","Cart item id is required")):update(Long.valueOf(String.valueOf(id)),b);}
  @DeleteMapping("/cart/{id}") public ResponseEntity<?> deleteCart(@PathVariable Long id){return remove(id);}
  @DeleteMapping("/cart/clear/{userId}") public ResponseEntity<?> clearCart(@PathVariable String userId){records.deleteAll(records.findByTypeAndUserIdOrderByCreatedAtDesc("cart",userId));return ResponseEntity.noContent().build();}

  @GetMapping("/favorites/user/{userId}") public List<Map<String,Object>> favorites(@PathVariable String userId){return user("favorite",userId);}
  @PostMapping("/favorites/toggle") public ResponseEntity<?> favorite(@RequestBody Map<String,Object>b){String userId=first(b,"userId","customerId");String menuId=first(b,"menuItemId","itemId");for(PlatformRecord r:records.findByTypeAndUserIdOrderByCreatedAtDesc("favorite",userId)){if(Objects.equals(first(map(r),"menuItemId","itemId"),menuId)){records.delete(r);return ResponseEntity.ok(Map.of("favorited",false));}}Map<String,Object> saved=save("favorite",b);saved.put("favorited",true);return ResponseEntity.status(HttpStatus.CREATED).body(saved);}

  @GetMapping("/orders/cafe/{cafeId}") public List<Map<String,Object>> cafeOrders(@PathVariable String cafeId){return cafe("order",cafeId);}
  @GetMapping("/orders/customer/{userId}") public List<Map<String,Object>> customerOrders(@PathVariable String userId){return user("order",userId);}
  @GetMapping("/orders/owner/{ownerId}") public List<Map<String,Object>> ownerOrders(@PathVariable String ownerId){return cafe("order",ownerId);}
  @PostMapping("/orders") public ResponseEntity<?> createOrder(@RequestBody Map<String,Object>b){b.putIfAbsent("status","Pending");return ResponseEntity.status(HttpStatus.CREATED).body(save("order",b));}
  @PutMapping("/orders/{id}/status") public ResponseEntity<?> orderStatus(@PathVariable Long id,@RequestParam String status){return update(id,new HashMap<>(Map.of("status",status)));}

  @GetMapping("/bookings/cafe/{cafeId}") public List<Map<String,Object>> cafeBookings(@PathVariable String cafeId){return cafe("booking",cafeId);}
  @GetMapping("/bookings/customer/{userId}") public List<Map<String,Object>> customerBookings(@PathVariable String userId){return user("booking",userId);}
  @PostMapping("/bookings") public ResponseEntity<?> booking(@RequestBody Map<String,Object>b){b.putIfAbsent("status","Pending");return ResponseEntity.status(HttpStatus.CREATED).body(save("booking",b));}
  @PutMapping("/bookings/{id}") public ResponseEntity<?> bookingStatus(@PathVariable Long id,@RequestParam(required=false) String status,@RequestBody(required=false) Map<String,Object>b){Map<String,Object>x=b==null?new HashMap<>():new HashMap<>(b);if(status!=null)x.put("status",status);return update(id,x);}

  @GetMapping("/users/{id}") public ResponseEntity<?> profile(@PathVariable Long id){return users.findById(id).<ResponseEntity<?>>map(u->ResponseEntity.ok(publicUser(u))).orElseGet(()->ResponseEntity.notFound().build());}
  @PutMapping("/users/{id}") public ResponseEntity<?> updateProfile(@PathVariable Long id,@RequestBody Map<String,Object>b){return users.findById(id).<ResponseEntity<?>>map(u->{if(b.containsKey("firstName"))u.setFirstName(value(b,"firstName"));if(b.containsKey("lastName"))u.setLastName(value(b,"lastName"));if(b.containsKey("phone"))u.setPhone(value(b,"phone"));if(b.containsKey("address"))u.setAddress(value(b,"address"));if(b.containsKey("city"))u.setCity(value(b,"city"));if(b.containsKey("state"))u.setState(value(b,"state"));if(b.containsKey("pincode"))u.setPincode(value(b,"pincode"));return ResponseEntity.ok(publicUser(users.save(u)));}).orElseGet(()->ResponseEntity.notFound().build());}
  @GetMapping("/dashboard/{cafeId}") public Map<String,Object> dashboard(@PathVariable String cafeId){return Map.of("orders",cafe("order",cafeId).size(),"bookings",cafe("booking",cafeId).size(),"tables",cafe("table",cafeId).size(),"revenue",cafe("order",cafeId).stream().mapToDouble(x->{Object v=x.get("totalAmount");try{return v==null?0:Double.parseDouble(String.valueOf(v));}catch(Exception e){return 0;}}).sum());}
  private Map<String,Object> publicUser(User u){Map<String,Object>m=new LinkedHashMap<>();m.put("id",u.getId());m.put("firstName",u.getFirstName());m.put("lastName",u.getLastName());m.put("email",u.getEmail());m.put("phone",u.getPhone());m.put("role",u.getRole());m.put("cafeId",u.getCafeId());m.put("cafeName",u.getCafeName());m.put("address",u.getAddress());m.put("city",u.getCity());m.put("state",u.getState());m.put("pincode",u.getPincode());return m;}
}

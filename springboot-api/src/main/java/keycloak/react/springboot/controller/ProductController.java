package keycloak.react.springboot.controller;

import java.math.BigDecimal;
import java.util.List;

import keycloak.react.springboot.dto.Product;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ProductController {

	private final List<Product> products = List.of(
			new Product("Wireless Mouse", "Ergonomic wireless mouse", new BigDecimal("29.99")),
			new Product("Mechanical Keyboard", "Compact mechanical keyboard", new BigDecimal("79.99")),
			new Product("USB-C Hub", "Multiport USB-C adapter", new BigDecimal("39.99"))
	);

	@GetMapping("/api/products")
	@PreAuthorize("hasAnyAuthority('ROLE_admin', 'ROLE_view_products')")
	public List<Product> getProducts() {
		return products;
	}
}
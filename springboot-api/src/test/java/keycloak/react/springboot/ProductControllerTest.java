package keycloak.react.springboot;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "app.frontend-origins=http://localhost:5173,http://localhost:3000")
class ProductControllerTest {

	private MockMvc mockMvc;

	@BeforeEach
	void setUp(@Autowired WebApplicationContext context) {
		mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
	}

	@Test
	void requiresBearerToken() throws Exception {
		mockMvc.perform(get("/api/products"))
				.andExpect(status().isUnauthorized())
				.andExpect(header().string("WWW-Authenticate", org.hamcrest.Matchers.startsWith("Bearer")));
	}

	@Test
	void returnsProductsAsJson() throws Exception {
		mockMvc.perform(get("/api/products").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_admin"))))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].name").value("Wireless Mouse"))
				.andExpect(jsonPath("$[0].description").value("Ergonomic wireless mouse"))
				.andExpect(jsonPath("$[0].price").value(29.99));
	}

	@Test
	void allowsUsersWithViewProductsRole() throws Exception {
		mockMvc.perform(get("/api/products").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_view_products"))))
				.andExpect(status().isOk());
	}

	@Test
	void forbidsAuthenticatedUsersWithoutAllowedRole() throws Exception {
		mockMvc.perform(get("/api/products").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_user"))))
				.andExpect(status().isForbidden());
	}
}

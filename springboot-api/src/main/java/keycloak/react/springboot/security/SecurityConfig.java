package keycloak.react.springboot.security;

import java.util.List;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;

@Configuration
@EnableMethodSecurity
class SecurityConfig {

	@Value("${app.frontend-origins}")
	List<String> frontendOrigins;

	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity http) {
		return http
				.cors(config -> config.configurationSource(request -> getCorsConfiguration()))
				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
				.oauth2ResourceServer(server -> server.jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter())))
				.build();
	}

	@Bean
	JwtAuthenticationConverter jwtAuthenticationConverter() {
		JwtGrantedAuthoritiesConverter scopeAuthoritiesConverter = new JwtGrantedAuthoritiesConverter();
		JwtAuthenticationConverter authenticationConverter = new JwtAuthenticationConverter();
		authenticationConverter.setJwtGrantedAuthoritiesConverter(jwt -> {
			Set<GrantedAuthority> authorities = new LinkedHashSet<>(scopeAuthoritiesConverter.convert(jwt));
			addKeycloakRoles(jwt, authorities);
			return authorities;
		});
		return authenticationConverter;
	}

	private static void addKeycloakRoles(Jwt jwt, Set<GrantedAuthority> authorities) {
		Map<String, Object> realmAccess = jwt.getClaimAsMap("realm_access");
		if (realmAccess != null) {
			addRoles(realmAccess, authorities);
		}

		Map<String, Object> resourceAccess = jwt.getClaimAsMap("resource_access");
		if (resourceAccess == null) {
			return;
		}

		Object reactAppAccess = resourceAccess.get("react-app");
		if (reactAppAccess instanceof Map<?, ?> clientClaims) {
			addRoles(clientClaims, authorities);
		}
	}

	private static void addRoles(Map<?, ?> accessClaims, Set<GrantedAuthority> authorities) {
		Object roles = accessClaims.get("roles");
		if (!(roles instanceof Collection<?> roleNames)) {
			return;
		}

		for (Object roleName : roleNames) {
			if (roleName instanceof String role) {
				String authority = role.startsWith("ROLE_") ? role : "ROLE_" + role;
				authorities.add(new SimpleGrantedAuthority(authority));
			}
		}
	}

	CorsConfiguration getCorsConfiguration() {
		CorsConfiguration cors = new CorsConfiguration();
		cors.setAllowedOrigins(frontendOrigins);
		cors.setAllowedMethods(List.of("GET"));
		cors.setAllowedHeaders(List.of("Authorization", "Content-Type"));
		return cors;
	}
}

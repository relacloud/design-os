<?php

declare(strict_types=1);

namespace Tests\Feature;

use Tests\TestCase;

final class MultipageSiteTest extends TestCase
{
    public function test_home_route_renders_the_openpage_home_document_and_shared_theme(): void
    {
        $this->withoutVite();

        $this->get('/')
            ->assertOk()
            ->assertSee('<title>Northstar — Move work forward</title>', false)
            ->assertSee('A calmer way to move work forward.')
            ->assertSee('Trusted by teams doing their best work')
            ->assertSee('data-designos-type="hero"', false)
            ->assertSee('--color-bg-0:#09090b', false)
            ->assertSee('href="/features"', false);
    }

    public function test_features_route_selects_its_own_document_and_navigation_state(): void
    {
        $this->withoutVite();

        $this->get('/features')
            ->assertOk()
            ->assertSee('Features — Northstar', false)
            ->assertSee('Your whole team, moving in the same direction.')
            ->assertSee('Flexible project views')
            ->assertSee('More focus. Fewer status chases.')
            ->assertSee('aria-current="page"', false);
    }

    public function test_pricing_route_renders_native_faq_interactions(): void
    {
        $this->withoutVite();

        $this->get('/pricing')
            ->assertOk()
            ->assertSee('Plans for every kind of momentum')
            ->assertSee('Talk to our team')
            ->assertSee('Can we try Northstar before paying?')
            ->assertSee('<details class="op-faq-item">', false)
            ->assertSee('data-designos-type="faq"', false);
    }

    public function test_unknown_page_paths_return_not_found(): void
    {
        $this->withoutVite();

        $this->get('/not-a-page')->assertNotFound();
    }
}

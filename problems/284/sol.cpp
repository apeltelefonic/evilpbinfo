#include <cstdio>
typedef long long ll;
ll pw(ll b,ll e,ll m){ll r=1%m;b%=m;while(e){if(e&1)r=r*b%m;b=b*b%m;e>>=1;}return r;}
int main(){int q;scanf("%d",&q);while(q--){ll a,p;scanf("%lld %lld",&a,&p);if(a%p==0)puts("-1");else printf("%lld\n",pw(a,p-2,p));}}

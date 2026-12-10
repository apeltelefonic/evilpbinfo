#include <cstdio>
typedef long long ll;const ll M=1000000007;ll A;
void g(ll k,ll&p,ll&s){if(k==0){p=1;s=0;return;}if(k%2){g(k-1,p,s);s=(1+A*s)%M;p=p*A%M;}else{g(k/2,p,s);s=(s+s*p)%M;p=p*p%M;}}
int main(){ll a,n,p,s;scanf("%lld %lld",&a,&n);A=a%M;g(n+1,p,s);printf("%lld\n",s);}

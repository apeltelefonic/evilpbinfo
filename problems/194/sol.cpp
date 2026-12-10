#include <cstdio>
long long g(long long a,long long b){while(b){long long r=a%b;a=b;b=r;}return a;}
int main(){int n;scanf("%d",&n);long long p=0,q=1;while(n--){long long a,b;scanf("%lld %lld",&a,&b);long long l=q/g(q,b)*b;p=p*(l/q)+a*(l/b);q=l;long long d=g(p,q);p/=d;q/=d;}printf("%lld/%lld\n",p,q);}

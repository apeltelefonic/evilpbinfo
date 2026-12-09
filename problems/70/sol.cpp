#include <cstdio>
typedef unsigned long long u;
u pw(u a,u b,u m){a%=m;u r=1%m;while(b){if(b&1)r=r*a%m;a=a*a%m;b>>=1;}return r;}
int main(){int n;scanf("%d",&n);u s=0;while(n--){u a,b;scanf("%llu %llu",&a,&b);s=(s+pw(a,b,10))%10;}printf("%llu\n",s);}

#include <cstdio>
int main(){long long x,p=0;int have=0,c=0;while(scanf("%lld",&x)==1&&x){if(have&&((x&1)==(p&1)))c++;p=x;have=1;}printf("%d\n",c);}

#include <cstdio>
typedef unsigned long long u;
int main(){u a,b,m;scanf("%llu %llu %llu",&a,&b,&m);u r=1%m;a%=m;while(b){if(b&1)r=(unsigned __int128)r*a%m;a=(unsigned __int128)a*a%m;b>>=1;}printf("%llu\n",r);}

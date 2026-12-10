#include <cstdio>
int main(){long long n;int k;scanf("%lld %d",&n,&k);long long r=0,p=1;bool any=false;do{int d=n%10;n/=10;if(d!=k){r+=d*p;p*=10;any=true;}}while(n);
if(!any)puts("-1");else printf("%lld\n",r);}

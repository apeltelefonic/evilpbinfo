#include <cstdio>
static long long rd(){int c=getchar();while(c!=45&&(c<48||c>57))c=getchar();int s=1;if(c==45){s=-1;c=getchar();}long long x=0;while(c>=48&&c<=57){x=x*10+c-48;c=getchar();}return x*s;}
int main(){int T;T=(int)rd();long long c[]={500,200,100,50,20,10,5,2,1};while(T--){long long s;s=rd();long long r=0;for(long long x:c){r+=s/x;s%=x;}printf("%lld\n",r);}}

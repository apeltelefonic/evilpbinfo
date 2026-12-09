#include <cstdio>
#include <vector>
#include <algorithm>
static long long rd(){int c=getchar();while(c!=45&&(c<48||c>57))c=getchar();int s=1;if(c==45){s=-1;c=getchar();}long long x=0;while(c>=48&&c<=57){x=x*10+c-48;c=getchar();}return x*s;}
int main(){int n;n=(int)rd();std::vector<long long> t(n);for(auto&x:t)x=rd();std::sort(t.begin(),t.end());long long s=0,c=0;for(auto x:t){s+=c;c+=x;}printf("%lld\n",s);}

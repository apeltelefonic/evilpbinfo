#include <cstdio>
#include <vector>
static long long rd(){int c=getchar();while(c!=45&&(c<48||c>57))c=getchar();int s=1;if(c==45){s=-1;c=getchar();}long long x=0;while(c>=48&&c<=57){x=x*10+c-48;c=getchar();}return x*s;}
int main(){int n;n=(int)rd();std::vector<long long> a(n);for(auto&x:a)x=rd();long long cur=0,far=0;int j=0;for(int i=0;i<n-1;i++){if(i>far){puts("-1");return 0;}if(i+a[i]>far)far=i+a[i];if(i==cur){if(far<=i){puts("-1");return 0;}j++;cur=far;if(cur>=n-1)break;}}printf("%d\n",j);}

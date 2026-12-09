#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937_64 r(t*61);
if(t==1){printf("3 3\n1\n4\n7\n");return 0;}
if(t==2){printf("1 1\n1\n");return 0;}
int n=t<5?3+t:(t<8?40:60);int q=t<5?(1<<n)-1:100000;printf("%d %d\n",n,q);
unsigned long long tot=(n==64)?0:((1ULL<<n)-1);
for(int i=0;i<q;i++){unsigned long long k;if(t<5)k=i+1;else if(i==0)k=tot;else if(i==1)k=1;else k=r()%tot+1;printf("%llu\n",k);}}

#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("5\n1 4\n3 5\n0 6\n5 7\n8 9");return 0;}
int N[]={0,0,1,5,10,100,1000,100000,200000,200000,200000};int n=N[t];printf("%d\n",n);
for(int i=0;i<n;i++){long long s,f;if(t==9){s=2*i;f=2*i+2;}else if(t==10){s=0;f=1000000000;}else{long long L=t<5?20:(t<7?2000:1000000000);s=rnd(0,L-1);f=min(L,s+rnd(1,t==8?100000:L/10+1));}printf("%lld %lld\n",s,f);}
}

#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("rai\niad");return 0;}
int N[]={0,0,1,4,10,50,500,3000,3000,3000,3000},M[]={0,0,1,6,10,40,600,3000,2500,1,3000};int al[]={0,0,1,3,3,4,26,26,2,26,1};
string a,b;for(int i=0;i<N[t];i++)a+=char(97+rnd(0,al[t]-1));for(int i=0;i<M[t];i++)b+=char(97+rnd(0,al[t]-1));printf("%s\n%s\n",a.c_str(),b.c_str());
}

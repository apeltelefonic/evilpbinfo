#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("lucifer\nbelzebut");return 0;}
int N[]={0,0,1,5,30,200,1000,5000,5000,5000,5000},M[]={0,0,1,7,25,300,2000,5000,4000,5000,1};int al[]={0,0,2,3,4,26,5,26,2,1,26};
string a,b;for(int i=0;i<N[t];i++)a+=char(97+rnd(0,al[t]-1));for(int i=0;i<M[t];i++)b+=char(97+rnd(0,al[t]-1));if(t==2){a="a";b="b";}printf("%s\n%s\n",a.c_str(),b.c_str());
}

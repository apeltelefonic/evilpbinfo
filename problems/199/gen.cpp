#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*349);
if(t==1){puts("3\ncojoc\niad\na");return 0;}
int q=t<4?20:1000;printf("%d\n",q);
for(int i=0;i<q;i++){int L=t<4?r()%6+1:r()%1000+1;if(t==10)L=1000;int A=t==5?1:t<7?3:26;string s(L,'a');for(auto&ch:s)ch='a'+r()%A;
 if(r()%2)for(int j=0;j<L/2;j++)s[L-1-j]=s[j];if(t==8&&L>2){for(int j=0;j<L/2;j++)s[L-1-j]=s[j];s[L/2-1]=s[L/2-1]=='z'?'y':s[L/2-1]+1;}
 puts(s.c_str());}}

#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*439);
if(t==1){puts("iadul e un loc foarte cald");return 0;}
if(t==2){puts("singur");return 0;}
if(t==3){puts("b a c b a");return 0;}
int n=t<5?60:99990;string s;
while((int)s.size()<n){int L=r()%(t==6?3:t==7?20:8)+1;int A=t==8?2:26;if(!s.empty())s+=' ';for(int i=0;i<L;i++)s+='a'+r()%A;}
puts(s.c_str());}
